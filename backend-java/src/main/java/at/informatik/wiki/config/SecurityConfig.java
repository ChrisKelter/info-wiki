package at.informatik.wiki.config;

import at.informatik.wiki.data.service.UserService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.config.annotation.method.configuration.EnableGlobalMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.converter.RsaKeyConverters;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.saml2.core.Saml2X509Credential;
import org.springframework.security.saml2.provider.service.metadata.OpenSamlMetadataResolver;
import org.springframework.security.saml2.provider.service.registration.InMemoryRelyingPartyRegistrationRepository;
import org.springframework.security.saml2.provider.service.registration.RelyingPartyRegistration;
import org.springframework.security.saml2.provider.service.registration.RelyingPartyRegistrationRepository;
import org.springframework.security.saml2.provider.service.web.DefaultRelyingPartyRegistrationResolver;
import org.springframework.security.saml2.provider.service.web.Saml2MetadataFilter;

import java.io.IOException;
import java.io.InputStream;
import java.security.cert.CertificateException;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.security.interfaces.RSAPrivateKey;

import static org.springframework.security.saml2.core.Saml2X509Credential.Saml2X509CredentialType.*;


/**
 * Spring configuration for web security.
 *
 * @author Christopher Kelter
 */
@Configuration
@EnableWebSecurity
@EnableGlobalMethodSecurity(prePostEnabled = true)
public class SecurityConfig extends WebSecurityConfigurerAdapter {

    @Value("${frontend.url}")
    String frontendUrl;

    @Value("${saml.attribute.username}")
    private String usernameAttribute;
    @Value("${saml.attribute.firstname}")
    private String firstnameAttribute;
    @Value("${saml.attribute.lastname}")
    private String lastnameAttribute;
    @Value("${saml.attribute.email}")
    private String emailAttribute;
    @Value("${saml.attribute.affiliation}")
    private String affiliationAttribute;

    final UserService userService;

    public SecurityConfig(UserService userService) {
        this.userService = userService;
    }

    @Override
    protected void configure(HttpSecurity http) throws Exception {
        http.csrf().disable();
        http.cors();
        http.headers().frameOptions().disable();    //needed for H2 web console

        http.saml2Login(saml -> {
            saml.addObjectPostProcessor(new SamlPostProcessor(userService, usernameAttribute, firstnameAttribute, lastnameAttribute, emailAttribute, affiliationAttribute));
            saml.defaultSuccessUrl(frontendUrl + "/authHandler?login");
            saml.failureUrl(frontendUrl + "/login?error=saml");
        });

        http.logout()
                .logoutUrl("/logout")
                .logoutSuccessUrl(frontendUrl + "/authHandler?logout");

        http.exceptionHandling().authenticationEntryPoint((request, response, authException) -> {
            if (SecurityContextHolder.getContext().getAuthentication() == null) {
                response.sendError(401);
            } else {
                response.sendError(403);
            }
        });

        http.authorizeRequests()
                //Permit access to the H2 console
                .antMatchers("/h2-console/**").permitAll()
                //Permit access for all to error pages
                .antMatchers("/error/**")
                .permitAll()
                //Permit access for all to auth pages
                .antMatchers("/auth/**")
                .permitAll()
                .antMatchers("/download/**")
                .hasAnyAuthority("STUDENT", "ADMIN")
                .antMatchers("/socket/**")
                .permitAll()
                // Only access with admin role
                .antMatchers("/admin/**")
                .hasAnyAuthority("ADMIN")
                //Permit access only for some roles
                .antMatchers("/secured/**")
                .hasAnyAuthority("STUDENT", "ADMIN")
                .antMatchers("/saml2/**").permitAll()
                // Permit access to contact form to all
                .antMatchers("/").permitAll();
    }

    @Bean
    public Saml2MetadataFilter saml2MetadataFilter(RelyingPartyRegistrationRepository repository) {
        return new Saml2MetadataFilter(new DefaultRelyingPartyRegistrationResolver(repository), new OpenSamlMetadataResolver());
    }

    @Bean
    public RelyingPartyRegistrationRepository relyingPartyRegistrationRepository(final RelyingPartyRegistration relyingPartyRegistration) {
        return new InMemoryRelyingPartyRegistrationRepository(relyingPartyRegistration);
    }

    @Bean
    public RelyingPartyRegistration relyingPartyRegistration(
            @Value("${saml.registrationId}") String registrationId,
            @Value("${saml.idp.entityId}") String idpEntityId,
            @Value("${saml.idp.verificationCert}") String idpVerificationCert,
            @Value("${saml.idp.ssoEndpoint}") String idpSsoEndpoint,
            @Value("${saml.sp.signingKey}") String spSigningKey,
            @Value("${saml.sp.signingCert}") String spSigningCert)
            throws CertificateException, IOException
    {
        //local entity ID - autogenerated based on URL
        String localEntityIdTemplate = "{baseUrl}/saml2/service-provider-metadata/{registrationId}";
        //local SSO URL - autogenerated, endpoint to receive SAML Response objects
        String acsUrlTemplate = "{baseUrl}/login/saml2/sso/{registrationId}";
        //local signing (and local decryption key and remote encryption certificate)
        Saml2X509Credential signingCredential = getSigningCredential(spSigningKey, spSigningCert);
        //IDP certificate for verification of incoming messages
        Saml2X509Credential idpVerificationCertificate = getVerificationCertificate(idpVerificationCert);

        return RelyingPartyRegistration.withRegistrationId(registrationId)
                .entityId(localEntityIdTemplate)
                .assertionConsumerServiceLocation(acsUrlTemplate)
                .signingX509Credentials(c -> c.add(signingCredential))
                .assertingPartyDetails(details -> details
                        .entityId(idpEntityId)
                        .singleSignOnServiceLocation(idpSsoEndpoint)
                        .verificationX509Credentials(c -> c.add(idpVerificationCertificate)))
                .build();

    }

    private Saml2X509Credential getSigningCredential(String key, String cert) throws IOException, CertificateException {

        RSAPrivateKey privateKey;
        try (InputStream inputStream = new ClassPathResource(key).getInputStream()) {
            privateKey = RsaKeyConverters.pkcs8().convert(inputStream);
        }

        X509Certificate certificate;
        try (InputStream inputStream = new ClassPathResource(cert).getInputStream()) {
            certificate = (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(inputStream);
        }

        return new Saml2X509Credential(privateKey, certificate, SIGNING, DECRYPTION);
    }

    private Saml2X509Credential getVerificationCertificate(String cert) throws IOException, CertificateException {
        try (InputStream inputStream = new ClassPathResource(cert).getInputStream()) {
            X509Certificate certificate = (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(inputStream);
            return new Saml2X509Credential(certificate, ENCRYPTION, VERIFICATION);
        }
    }


    @Bean
    PasswordEncoder passwordEncoder()
    {
        return new BCryptPasswordEncoder();
    }
}

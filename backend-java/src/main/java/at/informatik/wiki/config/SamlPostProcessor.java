package at.informatik.wiki.config;

import at.informatik.wiki.data.model.UserModel;
import at.informatik.wiki.data.model.UserRole;
import at.informatik.wiki.data.service.UserService;
import org.opensaml.core.xml.XMLObject;
import org.opensaml.saml.saml2.core.Assertion;
import org.opensaml.saml.saml2.core.Attribute;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.config.annotation.ObjectPostProcessor;
import org.springframework.security.core.AuthenticatedPrincipal;
import org.springframework.security.saml2.provider.service.authentication.DefaultSaml2AuthenticatedPrincipal;
import org.springframework.security.saml2.provider.service.authentication.OpenSamlAuthenticationProvider;
import org.springframework.security.saml2.provider.service.authentication.Saml2Authentication;
import org.w3c.dom.Element;
import org.w3c.dom.Node;

import java.util.*;
import java.util.stream.Collectors;

public class SamlPostProcessor implements ObjectPostProcessor<OpenSamlAuthenticationProvider> {

    private final Logger logger = LoggerFactory.getLogger(SamlPostProcessor.class);

    private final UserService userService;

    private final String usernameAttribute;
    private final String firstnameAttribute;
    private final String lastnameAttribute;
    private final String emailAttribute;
    private final String affiliationAttribute;

    public SamlPostProcessor(UserService userService, String usernameAttribute, String firstnameAttribute, String lastnameAttribute, String emailAttribute, String affiliationAttribute) {
        this.usernameAttribute = usernameAttribute;
        this.firstnameAttribute = firstnameAttribute;
        this.lastnameAttribute = lastnameAttribute;
        this.emailAttribute = emailAttribute;
        this.userService = userService;
        this.affiliationAttribute = affiliationAttribute;
    }

    @Override
    public <O extends OpenSamlAuthenticationProvider> O postProcess(O provider) {
        provider.setResponseAuthenticationConverter(responseToken -> {
            Assertion assertion = responseToken.getResponse().getAssertions().get(0);
            List<Attribute> attributes = assertion.getAttributeStatements().get(0).getAttributes();

            String username = parseUsername(attributes);
            responseToken.getToken().getCredentials();

            AuthenticatedPrincipal principal = new DefaultSaml2AuthenticatedPrincipal(username, new HashMap<>());

            Set<UserRole> authorities;
            if (userService.userExistsAndIsEnabled(username)) {
                Set<UserRole> userRoles = userService.loadRoleByUsername(username);
                logger.info("user " + username + " authenticated with roles " + userRoles);
                authorities = userRoles;
            } else if (userService.userExists(username)) {
                logger.info("disabled user " + username + " tried to log in");
                throw new IllegalArgumentException("user is disabled");
            } else {
                boolean enabled = affiliationCheck(attributes);
                logger.info("creating new user " + username + " that is " + (enabled ? "enabled" : "disabled"));
                UserModel savedUser = createUserFromAttributes(username, attributes, enabled);
                logger.info("new user created from saml login: " + savedUser.getUsername());
                if(!enabled) throw new IllegalArgumentException("user is disabled");
                authorities = savedUser.getRoles();
            }

            return new Saml2Authentication(principal, responseToken.getToken().getSaml2Response(), authorities);

        });
        return provider;
    }

    private boolean affiliationCheck(List<Attribute> attributes) {
        List<String> affiliations = parseAffiliations(attributes);
        boolean enabled = true;
        if (!affiliations.contains("student@uibk.ac.at")) {
            logger.warn("User is not a student");
            throw new IllegalArgumentException("user is not a student");
        }
        if (affiliations.contains("staff@uibk.ac.at")) {
            logger.info("user is uibk employed");
            enabled = false;
        }
        if (!parseMail(attributes).endsWith("@student.uibk.ac.at")) {
            logger.warn("User has invalid mail extension");
            enabled = false;
        }
        return enabled;
    }

    private UserModel createUserFromAttributes(String username, List<Attribute> attributes, boolean enabled) {
        UserModel user = new UserModel();
        user.setEnabled(enabled);
        user.setUsername(username);
        HashSet<UserRole> roles = new HashSet<>();
        roles.add(UserRole.STUDENT);
        user.setRoles(roles);
        user.setEmail(parseMail(attributes));
        user.setFirstName(parseFirstName(attributes));
        user.setLastName(parseLastname(attributes));
        return userService.create(user);
    }


    private String parseUsername(List<Attribute> attributes) {
        return parseAttribute(attributes, usernameAttribute);
    }

    private String parseFirstName(List<Attribute> attributes) {
        return parseAttribute(attributes, firstnameAttribute);
    }

    private String parseLastname(List<Attribute> attributes) {
        return parseAttribute(attributes, lastnameAttribute);
    }

    private String parseMail(List<Attribute> attributes) {
        return parseAttribute(attributes, emailAttribute);
    }

    private List<String> parseAffiliations(List<Attribute> attributes) {
        return attributes.stream()
                .filter(a -> a.getName().equals(affiliationAttribute))
                .flatMap(attribute -> attribute.getAttributeValues().stream().map(XMLObject::getDOM))
                .filter(Objects::nonNull)
                .map(Node::getTextContent)
                .collect(Collectors.toList());
    }

    private String parseAttribute(List<Attribute> attributes, String name) {
        Attribute attribute = attributes.stream().filter(a -> a.getName().equals(name)).findFirst().orElse(null);
        if (attribute != null) {
            Element element = attribute.getAttributeValues().get(0).getDOM();
            if (element != null)
                return element.getTextContent();
        }
        return null;
    }

}

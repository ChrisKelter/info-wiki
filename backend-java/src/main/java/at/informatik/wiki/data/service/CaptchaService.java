package at.informatik.wiki.data.service;

import at.informatik.wiki.controller.model.CaptchaResponse;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.Map;
import java.util.TreeMap;

/**
 * Service for working with Google Recaptcha
 * @version 1.0
 * @author Christopher Kelter
 */
@Service
public class CaptchaService {
    private final RestTemplate restTemplate;

    public CaptchaService(RestTemplateBuilder restTemplateBuilder) {
        this.restTemplate = restTemplateBuilder.build();
    }

    @Value("${google.recaptcha.secret.key}")
    private String recaptchaSecret;

    @Value("${google.recaptcha.url}")
    private String url;

    @Value("${google.recaptcha.min.score}")
    private double minScore;

    /**
     * Validates a token from Google Recaptcha
     * @param token to validate
     * @return true if token was valid
     */
    public boolean validateToken(String token) {
        Map<String, String> data = new TreeMap<>();
        data.put("secret", recaptchaSecret);
        data.put("response", token);

        CaptchaResponse response = restTemplate.postForObject(url, generateFormData(data), CaptchaResponse.class);
        if(response != null && response.isSuccess()) {
            return response.getScore() > minScore;
        }

        else {
            return false;
        }
    }

    /**
     * Transforms the given Map to an HttPEntity to send the HttPEntity as from/data
     * @param keyValue to transform
     * @return HttpEntity as from/data encoded key value pairs
     */
    private static HttpEntity<MultiValueMap<String, String>> generateFormData(Map<String, String> keyValue) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> data= new LinkedMultiValueMap<>();
        keyValue.forEach((k,v) -> {
            data.put(k, Collections.singletonList(v));
        });
        return new HttpEntity<>(data, headers);
    }
}

package at.informatik.wiki.config;

import at.informatik.wiki.data.service.StorageService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration to initialize {@link StorageService}
 */
@Configuration
public class StorageConfig {
    @Bean
    CommandLineRunner init(StorageService storageService) {
        return (args) -> storageService.initStorageService();
    }

}


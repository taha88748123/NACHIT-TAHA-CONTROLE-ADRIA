package ma.adria.keynote.config;

import ma.adria.keynote.entity.Keynote;
import ma.adria.keynote.repository.KeynoteRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    CommandLineRunner seedKeynotes(KeynoteRepository repository) {
        return args -> {
            if (repository.count() > 0) {
                return;
            }
            repository.save(new Keynote("YOUSSFI", "Mohamed", "m.youssfi@example.com",
                    "Professeur en systemes distribues"));
            repository.save(new Keynote("EL ADRIA", "Salma", "s.eladria@example.com",
                    "Architecte cloud"));
            repository.save(new Keynote("BENNANI", "Youssef", "y.bennani@example.com",
                    "Expert DevOps"));
            log.info("Donnees de demonstration Keynotes initialisees (3 enregistrements).");
        };
    }
}

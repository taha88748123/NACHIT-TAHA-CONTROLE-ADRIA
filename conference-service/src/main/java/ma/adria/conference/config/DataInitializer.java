package ma.adria.conference.config;

import ma.adria.conference.entity.Conference;
import ma.adria.conference.entity.ConferenceType;
import ma.adria.conference.entity.Review;
import ma.adria.conference.repository.ConferenceRepository;
import ma.adria.conference.service.ScoreCalculator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    CommandLineRunner seedConferences(ConferenceRepository repository) {
        return args -> {
            if (repository.count() > 0) {
                return;
            }

            Conference c1 = new Conference();
            c1.setTitre("Architecture des systemes distribues");
            c1.setType(ConferenceType.ACADEMIQUE);
            c1.setDate(LocalDate.of(2026, 12, 15));
            c1.setDuree(90);
            c1.setNombreInscrits(150);
            c1.setKeynoteId(1L);
            addReview(c1, LocalDate.of(2026, 12, 16), "Expose clair et progressif.", 5);
            addReview(c1, LocalDate.of(2026, 12, 17), "Beaucoup de contenu, tres utile.", 4);
            addReview(c1, LocalDate.of(2026, 12, 18), "Bon equilibre theorie et pratique.", 5);
            c1.setScore(ScoreCalculator.calculate(c1.getReviews()));

            Conference c2 = new Conference();
            c2.setTitre("Microservices avec Spring Cloud");
            c2.setType(ConferenceType.COMMERCIALE);
            c2.setDate(LocalDate.of(2026, 12, 20));
            c2.setDuree(60);
            c2.setNombreInscrits(80);
            c2.setKeynoteId(2L);
            addReview(c2, LocalDate.of(2026, 12, 21), "Demonstration convaincante.", 4);
            addReview(c2, LocalDate.of(2026, 12, 22), "Un peu court mais pertinent.", 3);
            c2.setScore(ScoreCalculator.calculate(c2.getReviews()));

            Conference c3 = new Conference();
            c3.setTitre("DevOps et conteneurs");
            c3.setType(ConferenceType.ACADEMIQUE);
            c3.setDate(LocalDate.of(2027, 1, 10));
            c3.setDuree(120);
            c3.setNombreInscrits(200);
            c3.setKeynoteId(3L);
            c3.setScore(ScoreCalculator.calculate(c3.getReviews()));

            repository.save(c1);
            repository.save(c2);
            repository.save(c3);
            log.info("Donnees de demonstration Conferences/Reviews initialisees (3 conferences).");
        };
    }

    private void addReview(Conference conference, LocalDate date, String texte, int note) {
        Review review = new Review();
        review.setDate(date);
        review.setTexte(texte);
        review.setNote(note);
        review.setConference(conference);
        conference.getReviews().add(review);
    }
}

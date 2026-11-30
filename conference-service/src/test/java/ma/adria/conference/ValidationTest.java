package ma.adria.conference;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import ma.adria.conference.dto.ConferenceRequest;
import ma.adria.conference.dto.ReviewRequest;
import ma.adria.conference.entity.ConferenceType;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class ValidationTest {

    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        factory.close();
    }

    @Test
    void reviewNoteMustBeBetween1And5() {
        ReviewRequest zero = new ReviewRequest(LocalDate.now(), "texte", 0);
        ReviewRequest six = new ReviewRequest(LocalDate.now(), "texte", 6);
        ReviewRequest five = new ReviewRequest(LocalDate.now(), "texte", 5);

        assertThat(validator.validate(zero)).extracting(ConstraintViolation::getMessage)
                .contains("La note doit etre comprise entre 1 et 5");
        assertThat(validator.validate(six)).extracting(ConstraintViolation::getMessage)
                .contains("La note doit etre comprise entre 1 et 5");
        assertThat(validator.validate(five)).isEmpty();
    }

    @Test
    void conferenceDurationAndAttendeesMustNotBeNegative() {
        ConferenceRequest request = new ConferenceRequest("Titre", ConferenceType.ACADEMIQUE,
                LocalDate.now(), -10, -1, 1L);

        Set<ConstraintViolation<ConferenceRequest>> violations = validator.validate(request);

        assertThat(violations).extracting(ConstraintViolation::getMessage)
                .contains("La duree ne doit pas etre negative",
                        "Le nombre d'inscrits ne doit pas etre negatif");
    }

    @Test
    void conferenceTypeIsMandatory() {
        ConferenceRequest request = new ConferenceRequest("Titre", null,
                LocalDate.now(), 60, 10, 1L);

        assertThat(validator.validate(request)).extracting(ConstraintViolation::getMessage)
                .contains("Le type est obligatoire (ACADEMIQUE ou COMMERCIALE)");
    }
}

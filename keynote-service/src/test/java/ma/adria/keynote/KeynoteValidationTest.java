package ma.adria.keynote;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import ma.adria.keynote.dto.KeynoteRequest;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class KeynoteValidationTest {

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
    void shouldRejectInvalidEmail() {
        KeynoteRequest request = new KeynoteRequest("Nom", "Prenom", "pas-un-email", "Fonction");
        Set<ConstraintViolation<KeynoteRequest>> violations = validator.validate(request);
        assertThat(violations).extracting(ConstraintViolation::getMessage)
                .contains("Format d'email invalide");
    }

    @Test
    void shouldRejectBlankFields() {
        KeynoteRequest request = new KeynoteRequest(" ", "", "", "Fonction");
        Set<ConstraintViolation<KeynoteRequest>> violations = validator.validate(request);
        assertThat(violations).hasSizeGreaterThanOrEqualTo(3);
    }

    @Test
    void shouldAcceptValidRequest() {
        KeynoteRequest request = new KeynoteRequest("YOUSSFI", "Mohamed",
                "m.youssfi@example.com", "Professeur");
        assertThat(validator.validate(request)).isEmpty();
    }
}

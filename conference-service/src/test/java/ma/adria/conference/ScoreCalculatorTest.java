package ma.adria.conference;

import ma.adria.conference.service.ScoreCalculator;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ScoreCalculatorTest {

    @Test
    void shouldReturnZeroWhenNoReview() {
        assertThat(ScoreCalculator.calculateFromNotes(List.of()))
                .isEqualByComparingTo(new BigDecimal("0.00"));
    }

    @Test
    void shouldComputeExactAverage() {
        assertThat(ScoreCalculator.calculateFromNotes(List.of(5, 4)))
                .isEqualByComparingTo(new BigDecimal("4.50"));
    }

    @Test
    void shouldRoundToTwoDecimals() {
        assertThat(ScoreCalculator.calculateFromNotes(List.of(4, 4, 5)))
                .isEqualByComparingTo(new BigDecimal("4.33"));
    }

    @Test
    void shouldHandleSingleReview() {
        assertThat(ScoreCalculator.calculateFromNotes(List.of(3)))
                .isEqualByComparingTo(new BigDecimal("3.00"));
    }

    @Test
    void shouldComputeMinAndMaxNotes() {
        assertThat(ScoreCalculator.calculateFromNotes(List.of(1, 5)))
                .isEqualByComparingTo(new BigDecimal("3.00"));
    }
}

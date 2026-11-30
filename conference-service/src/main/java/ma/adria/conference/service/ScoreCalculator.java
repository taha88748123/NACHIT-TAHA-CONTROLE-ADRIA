package ma.adria.conference.service;

import ma.adria.conference.entity.Review;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

/**
 * Calcul du score d'une conference : moyenne arithmetique des notes,
 * arrondie a deux decimales (HALF_UP). Aucune review => 0.00.
 */
public final class ScoreCalculator {

    private ScoreCalculator() {
    }

    public static BigDecimal calculateFromNotes(List<Integer> notes) {
        if (notes == null || notes.isEmpty()) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        double average = notes.stream().mapToInt(Integer::intValue).average().orElse(0.0);
        return BigDecimal.valueOf(average).setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal calculate(List<Review> reviews) {
        if (reviews == null || reviews.isEmpty()) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return calculateFromNotes(reviews.stream().map(Review::getNote).toList());
    }
}

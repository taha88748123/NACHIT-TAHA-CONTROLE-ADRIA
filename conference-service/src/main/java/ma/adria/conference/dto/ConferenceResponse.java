package ma.adria.conference.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDate;

@Schema(description = "Conference retournee par l'API avec son score et, si disponible, son keynote")
public record ConferenceResponse(
        Long id,
        String titre,
        String type,
        LocalDate date,
        Integer duree,
        Integer nombreInscrits,
        BigDecimal score,
        int nombreReviews,
        Long keynoteId,
        KeynoteDto keynote,
        boolean keynoteDisponible
) {
}

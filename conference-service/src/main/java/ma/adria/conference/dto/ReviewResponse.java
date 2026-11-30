package ma.adria.conference.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(description = "Review retournee par l'API")
public record ReviewResponse(
        Long id,
        LocalDate date,
        String texte,
        Integer note,
        Long conferenceId
) {
}

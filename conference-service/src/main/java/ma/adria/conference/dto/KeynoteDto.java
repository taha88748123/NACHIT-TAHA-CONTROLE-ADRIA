package ma.adria.conference.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Informations du keynote obtenues via OpenFeign")
public record KeynoteDto(
        Long id,
        String nom,
        String prenom,
        String email,
        String fonction
) {
}

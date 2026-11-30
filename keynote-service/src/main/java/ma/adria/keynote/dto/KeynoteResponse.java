package ma.adria.keynote.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Keynote retourne par l'API")
public record KeynoteResponse(
        Long id,
        String nom,
        String prenom,
        String email,
        String fonction
) {
}

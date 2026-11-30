package ma.adria.keynote.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Donnees de creation ou modification d'un keynote")
public record KeynoteRequest(
        @Schema(example = "YOUSSFI")
        @NotBlank(message = "Le nom est obligatoire")
        @Size(max = 80, message = "Le nom ne doit pas depasser 80 caracteres")
        String nom,

        @Schema(example = "Mohamed")
        @NotBlank(message = "Le prenom est obligatoire")
        @Size(max = 80, message = "Le prenom ne doit pas depasser 80 caracteres")
        String prenom,

        @Schema(example = "m.youssfi@example.com")
        @NotBlank(message = "L'email est obligatoire")
        @Email(message = "Format d'email invalide")
        @Size(max = 150, message = "L'email ne doit pas depasser 150 caracteres")
        String email,

        @Schema(example = "Professeur en systemes distribues")
        @NotBlank(message = "La fonction est obligatoire")
        @Size(max = 120, message = "La fonction ne doit pas depasser 120 caracteres")
        String fonction
) {
}

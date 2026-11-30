package ma.adria.conference.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import ma.adria.conference.entity.ConferenceType;

import java.time.LocalDate;

@Schema(description = "Donnees de creation ou modification d'une conference")
public record ConferenceRequest(
        @Schema(example = "Architecture des systemes distribues")
        @jakarta.validation.constraints.NotBlank(message = "Le titre est obligatoire")
        @Size(max = 200, message = "Le titre ne doit pas depasser 200 caracteres")
        String titre,

        @Schema(example = "ACADEMIQUE", allowableValues = {"ACADEMIQUE", "COMMERCIALE"})
        @NotNull(message = "Le type est obligatoire (ACADEMIQUE ou COMMERCIALE)")
        ConferenceType type,

        @Schema(example = "2026-12-15")
        @NotNull(message = "La date est obligatoire")
        LocalDate date,

        @Schema(example = "90", description = "Duree en minutes, valeur positive ou nulle")
        @NotNull(message = "La duree est obligatoire")
        @PositiveOrZero(message = "La duree ne doit pas etre negative")
        Integer duree,

        @Schema(example = "150")
        @NotNull(message = "Le nombre d'inscrits est obligatoire")
        @PositiveOrZero(message = "Le nombre d'inscrits ne doit pas etre negatif")
        Integer nombreInscrits,

        @Schema(example = "1", description = "Identifiant d'un keynote existant")
        @NotNull(message = "Le keynoteId est obligatoire")
        @Positive(message = "Le keynoteId doit etre positif")
        Long keynoteId
) {
}

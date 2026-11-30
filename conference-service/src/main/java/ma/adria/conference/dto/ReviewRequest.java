package ma.adria.conference.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Schema(description = "Donnees de creation d'une review")
public record ReviewRequest(
        @Schema(example = "2026-12-16")
        @NotNull(message = "La date de la review est obligatoire")
        LocalDate date,

        @Schema(example = "Conference tres claire et bien structuree")
        @NotBlank(message = "Le texte de la review est obligatoire")
        @Size(max = 1000, message = "Le texte ne doit pas depasser 1000 caracteres")
        String texte,

        @Schema(example = "4", minimum = "1", maximum = "5")
        @NotNull(message = "La note est obligatoire")
        @Min(value = 1, message = "La note doit etre comprise entre 1 et 5")
        @Max(value = 5, message = "La note doit etre comprise entre 1 et 5")
        Integer note
) {
}

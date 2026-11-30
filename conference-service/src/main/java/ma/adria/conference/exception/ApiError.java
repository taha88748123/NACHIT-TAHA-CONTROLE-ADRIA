package ma.adria.conference.exception;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.Map;

@Schema(description = "Erreur normalisee de l'API")
public record ApiError(
        Instant timestamp,
        int status,
        String error,
        String message,
        Map<String, String> details
) {
}

package ma.adria.conference.exception;

public class KeynoteServiceUnavailableException extends RuntimeException {
    public KeynoteServiceUnavailableException(Throwable cause) {
        super("Le service keynote-service est momentanement indisponible : "
                + "impossible de valider ou de recuperer le keynote. Reessayez plus tard.", cause);
    }
}

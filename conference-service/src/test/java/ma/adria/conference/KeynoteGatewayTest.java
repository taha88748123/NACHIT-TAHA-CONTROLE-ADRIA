package ma.adria.conference;

import feign.FeignException;
import feign.Request;
import ma.adria.conference.client.KeynoteClient;
import ma.adria.conference.dto.KeynoteDto;
import ma.adria.conference.exception.KeynoteNotFoundException;
import ma.adria.conference.exception.KeynoteServiceUnavailableException;
import ma.adria.conference.service.KeynoteGateway;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class KeynoteGatewayTest {

    private final KeynoteClient client = mock(KeynoteClient.class);
    private final KeynoteGateway gateway = new KeynoteGateway(client);

    @Test
    void shouldReturnKeynoteWhenServiceAvailable() {
        KeynoteDto dto = new KeynoteDto(1L, "YOUSSFI", "Mohamed", "m@example.com", "Professeur");
        when(client.findById(1L)).thenReturn(dto);

        assertThat(gateway.fetch(1L)).isEqualTo(dto);
    }

    @Test
    void shouldTranslateFeign404IntoKeynoteNotFound() {
        Request request = Request.create(Request.HttpMethod.GET, "/api/keynotes/9",
                Map.of(), null, StandardCharsets.UTF_8, null);
        when(client.findById(9L)).thenThrow(new FeignException.NotFound("not found", request, null, Map.of()));

        assertThatThrownBy(() -> gateway.fetch(9L))
                .isInstanceOf(KeynoteNotFoundException.class)
                .hasMessageContaining("9");
    }

    @Test
    void fallbackShouldNeverInventAKeynote() {
        assertThatThrownBy(() -> gateway.fallback(1L, new RuntimeException("connection refused")))
                .isInstanceOf(KeynoteServiceUnavailableException.class)
                .hasMessageContaining("indisponible");
    }

    @Test
    void tryFetchShouldReturnNullWhenServiceUnavailable() {
        Request request = Request.create(Request.HttpMethod.GET, "/api/keynotes/9",
                Map.of(), null, StandardCharsets.UTF_8, null);
        when(client.findById(9L)).thenThrow(new FeignException.NotFound("not found", request, null, Map.of()));

        assertThat(gateway.tryFetch(9L)).isNull();
    }
}

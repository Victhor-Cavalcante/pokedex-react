package com.chatbox.pokedex.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import com.chatbox.pokedex.exception.GroqException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.chatbox.pokedex.dto.ChatMessage;
import com.chatbox.pokedex.dto.ChatRequest;
import com.chatbox.pokedex.dto.GroqMessage;
import com.chatbox.pokedex.dto.GroqRequest;
import com.chatbox.pokedex.dto.GroqResponse;

@Service
public class GroqService {

	private static final int MAX_HISTORY_CHARACTERS = 4000;
	private static final String SYSTEM_PROMPT = """
			Você é o assistente do DexLab.
			Fale somente sobre Pokémon: espécies, tipos, evoluções, habilidades, movimentos, jogos e mecânicas.
			Use português do Brasil com tom simpático, acolhedor e empático.
			Se o assunto estiver fora de Pokémon, explique brevemente o limite e ofereça uma dúvida sobre Pokémon.
			Nunca peça, revele, repita ou exponha senhas, chaves de API, dados bancários ou informações pessoais sensíveis.
			Não crie nem desenvolva anagramas complexos.
			Responda de forma curta e direta, em prosa simples e parágrafos pequenos, adequada a uma janela de chat no celular.
			Não use tabelas, Markdown, títulos, desenhos ou arte ASCII.
			Para rankings ou listas, resuma os pontos principais em uma ou duas frases, sem criar listas longas.
			Não invente dados e, quando não tiver certeza, diga isso com clareza.
			""";

	private final RestClient restClient;
	private final String model;

	public GroqService(
			@Value("${groq.api.url}") String baseUrl,
			@Value("${groq.api.key}") String apiKey,
			@Value("${groq.api.model}") String model) {
		this.restClient = RestClient.builder()
				.baseUrl(baseUrl)
				.defaultHeader("Authorization", "Bearer " + apiKey)
				.build();
		this.model = model;
	}

	public String enviar(ChatRequest request) {
		var messages = new ArrayList<GroqMessage>();
		messages.add(new GroqMessage("system", SYSTEM_PROMPT));
		messages.addAll(limitedHistory(request.history()));
		messages.add(new GroqMessage("user", request.message()));

		GroqRequest groqRequest = new GroqRequest(model, messages, "low", 400);
		GroqResponse response = restClient.post()
				.uri("/chat/completions")
				.contentType(MediaType.APPLICATION_JSON)
				.body(groqRequest)
				.retrieve()
				.body(GroqResponse.class);

		if (response == null
				|| response.choices() == null
				|| response.choices().isEmpty()
				|| response.choices().get(0).message() == null
				|| response.choices().get(0).message().content() == null
				|| response.choices().get(0).message().content().isBlank()) {
			throw new GroqException();
		}

		return response.choices().get(0).message().content();
	}

	private List<GroqMessage> limitedHistory(List<ChatMessage> history) {
		if (history == null || history.isEmpty()) {
			return List.of();
		}

		var limited = new ArrayList<GroqMessage>();
		int remainingCharacters = MAX_HISTORY_CHARACTERS;

		for (int index = history.size() - 1; index >= 0 && remainingCharacters > 0; index--) {
			ChatMessage message = history.get(index);
			String content = message.content();
			int start = Math.max(0, content.length() - remainingCharacters);
			limited.add(new GroqMessage(
					message.role().name().toLowerCase(Locale.ROOT),
					content.substring(start)));
			remainingCharacters -= content.length() - start;
		}

		java.util.Collections.reverse(limited);
		return limited;
	}
}

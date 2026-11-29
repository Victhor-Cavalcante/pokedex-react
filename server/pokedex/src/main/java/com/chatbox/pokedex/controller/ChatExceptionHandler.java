package com.chatbox.pokedex.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import com.chatbox.pokedex.dto.ErrorResponse;
import com.chatbox.pokedex.exception.GroqException;

@RestControllerAdvice
public class ChatExceptionHandler {

	@ExceptionHandler(MethodArgumentNotValidException.class)
	@ResponseStatus(HttpStatus.BAD_REQUEST)
	public ErrorResponse handleValidation(MethodArgumentNotValidException exception) {
		String message = exception.getBindingResult().getFieldErrors().stream()
				.map(error -> error.getDefaultMessage())
				.filter(error -> error != null && !error.isBlank())
				.findFirst()
				.orElse("A requisição contém campos inválidos.");
		return new ErrorResponse(message);
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	@ResponseStatus(HttpStatus.BAD_REQUEST)
	public ErrorResponse handleUnreadableMessage(HttpMessageNotReadableException exception) {
		return new ErrorResponse(
				"JSON inválido ou role não permitido. Use 'user' ou 'assistant'.");
	}

	@ExceptionHandler(RestClientResponseException.class)
	public ResponseEntity<ErrorResponse> handleGroqResponse(RestClientResponseException exception) {
		if (exception.getStatusCode().value() == 401) {
			return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
					.body(new ErrorResponse(
							"O assistente não conseguiu se autenticar no serviço. Tente novamente mais tarde."));
		}

		if (exception.getStatusCode().value() == 429) {
			return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
					.body(new ErrorResponse(
							"O assistente está recebendo muitas solicitações. Aguarde um momento e tente novamente."));
		}

		return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
				.body(new ErrorResponse("Não foi possível obter uma resposta agora. Tente novamente."));
	}

	@ExceptionHandler(ResourceAccessException.class)
	@ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
	public ErrorResponse handleGroqConnection(ResourceAccessException exception) {
		return new ErrorResponse(
				"Não consegui falar com o serviço de respostas. Tente novamente em instantes.");
	}

	@ExceptionHandler({ GroqException.class, RestClientException.class })
	@ResponseStatus(HttpStatus.BAD_GATEWAY)
	public ErrorResponse handleGroqFailure(RuntimeException exception) {
		return new ErrorResponse("Não foi possível obter uma resposta agora. Tente novamente.");
	}
}

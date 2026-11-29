package com.chatbox.pokedex.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

public record GroqRequest(
		String model,
		List<GroqMessage> messages,
		@JsonProperty("reasoning_effort") String reasoningEffort,
		@JsonProperty("max_completion_tokens") int maxCompletionTokens) {
}

package com.chatbox.pokedex.service;

import org.springframework.stereotype.Service;

import com.chatbox.pokedex.dto.ChatRequest;
import com.chatbox.pokedex.dto.ChatResponse;

@Service
public class ChatService {
	private final GroqService groqService;

	public ChatService(GroqService groqService) {
		this.groqService = groqService;
	}

	public ChatResponse reply(ChatRequest request) {
		return new ChatResponse(groqService.enviar(request));
	}
}

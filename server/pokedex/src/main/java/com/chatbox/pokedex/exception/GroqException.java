package com.chatbox.pokedex.exception;

public class GroqException extends RuntimeException {

	public GroqException() {
		super("O provedor não retornou uma resposta válida.");
	}
}

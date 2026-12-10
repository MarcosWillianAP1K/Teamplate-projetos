# Arquitetura do <Camada> — siga assim

> **Stack:** <linguagem, framework, versões>. Pasta: `<Frontend|Backend|Database>/`.
> **Padrão:** <nome do padrão de arquitetura>.

<!-- Este arquivo entra no AGENTS.md do projeto gerado, um nível de título abaixo (# vira ##).
     Escreva a arquitetura como regra a ser seguida à risca. Use blocos
     "<!-- @if tests -->" ... "<!-- @endif -->" para o que só vale com testes (e @if docker, @if backend...). -->

## Pastas

```text
<Pasta>/
└── ...                      # papel de cada pasta
```

## Regras

- <regra objetiva e verificável>

## Como criar uma feature nova

1. <passo>
<!-- @if tests -->

## Testes do <Camada>

- **Ferramenta e comando:** <ex.: pytest — `cd Backend && pytest`>
- **Onde ficam:** <caminho e padrão de nome>
- Toda feature nova vem com teste.
<!-- @endif -->

# Cadastro de produtos — catálogo público Biobel

Os produtos exibidos no site são carregados de `produtos.json`. Para cadastrar um item real, acrescente um novo objeto ao array, separado do anterior por vírgula. Não inclua comentários dentro do JSON (isso invalida o arquivo); use este exemplo apenas como modelo e substitua todos os campos por dados confirmados da loja.

```json
{
  "id": "identificador-unico-em-minusculas",
  "nome": "Nome real do produto",
  "marca": "Marca real",
  "categoria": "Categoria",
  "preco": 0.00,
  "precoAntigo": null,
  "tamanho": "Volume ou tamanho confirmado",
  "foto": "imagens/nome-da-foto-existente.jpeg",
  "descricaoCurta": "Descrição curta e verdadeira.",
  "paraQuem": "Público indicado conforme embalagem/fabricante.",
  "modoDeUso": "Modo de uso conforme embalagem/fabricante.",
  "estoque": "Consulte disponibilidade pelo WhatsApp.",
  "reserva": "Confirme a possibilidade de reserva pelo WhatsApp.",
  "selo": "",
  "imagemClasse": "padrao"
}
```

## Campos importantes
- `id`: único e estável; use letras minúsculas, números e hífens.
- `nome`, `marca`, `categoria`: dados reais para busca e filtros.
- `preco`: número em reais. Use `null` quando o preço for sob consulta.
- `precoAntigo`: número apenas se o preço anterior estiver confirmado; caso contrário `null`.
- `tamanho`: volume/peso/unidade confirmado ou `null`.
- `foto`: caminho de uma imagem real já disponível no repositório.
- `imagemClasse`: opcional; use `siage`, `ana-glow`, `truss` para os enquadramentos atuais ou `padrao`.
- Nunca cadastre produto, preço, desconto, estoque, tamanho ou depoimento fictício.
- Após editar, valide o JSON e teste busca, filtros, ordenação, detalhes e sacola.

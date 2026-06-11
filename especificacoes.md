# Contexto geral da aplicação Testrun
O fluxo que a aplicação resolve tem como start trazer as suites de teste do Jira para uma planilha em que eu posso especificar todo o cabeçalho da suíte de teste, os casos de teste atrelados a ela, o resultado da execução, etc.
Essa planilha será, posteriormente, armazenada em um drive para que seja acessível pelos demais interessados do projeto.

# Público-alvo
Profissionais da área de qualidade de software

# Relações entre as entidades
- A entidade maior é a suíte de teste
- Uma suíte de teste possui n execuções
- A suíte de teste engloba n casos de teste
- Cada caso de teste pode ter n bugs e melhorias atrelados a ele

# integração com o Jira
A aplicação deve ser capaz de - através da API do Jira - buscar por uma suíte de teste e trazer para o banco de dados da aplicação, a suíte de teste e seus casos de teste. A aplicação deve armazenar o link do caso de teste no Jira, seu nome, status e anexos como comentários, bugs e melhorias

# funcionalidades
- importação de suíte de teste do Jira (ou criação através da própria plataforma)
- gestão de estado do caso de teste, podendo alterar seu status, excluí-lo, atrelar bugs e melhorias, comentários e concluir o caso de teste
- Uma vez que todos os casos sejam concluídos, a opção para exportação para .xlsx e .pdf devem ser disponibilizadas

# objetivo final
O output da aplicação deve ser a exportação de um relatório da suíte de teste contendo seus casos de teste, seus bugs e melhorias e o cabeçalho com os metadados daquela suíte

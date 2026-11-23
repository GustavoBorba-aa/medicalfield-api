/**
 * API MedicalField organizada nas camadas tradicionais do Spring Boot.
 *
 * <p>Ordem sugerida para estudar um cadastro:</p>
 * <ol>
 *   <li>entity.Pessoa: representa a tabela do banco.</li>
 *   <li>dto.PessoaDTO: representa os dados recebidos na requisição.</li>
 *   <li>repository.PessoaRepository: JpaRepository fornece save, findById e findAll.</li>
 *   <li>service.PessoaService: contém criar, buscar, listar e atualizar.</li>
 *   <li>controller.PessoaController: transforma HTTP em chamadas ao service.</li>
 * </ol>
 *
 * <p>Autenticação, reenvio de operações e logs estão separados dos cadastros.
 * O campo com Version é controlado pelo JPA e começa em zero. Na atualização,
 * o cliente envia a versão que leu; divergências retornam HTTP 409.</p>
 *
 * <p>Padrões do trabalho: Repository nos repositórios JPA; Strategy na política
 * de conflito; Observer nos eventos de acesso; Adapter no cliente HTTP externo;
 * Facade na sincronização; Builder na montagem da ficha.</p>
 *
 * <p>O módulo Java fornece a API REST e o portal administrativo. O perfil local
 * prepara as tabelas de estudo e o primeiro acesso. O README e a coleção do Postman
 * mostram o fluxo completo de atendimento. O cliente offline está nos recursos
 * estáticos; as APIs Python/Node estão em servicos e executam na VM.</p>
 */
package br.com.medicalfield.api;

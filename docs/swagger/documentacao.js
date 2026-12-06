/* Visualização local: não faz chamadas à aplicação nem a validadores externos. */
const seletorApi = document.getElementById('api');
function mostrarContrato() {
  window.ui = SwaggerUIBundle({
    spec: medicalFieldContratos[seletorApi.value],
    dom_id: '#swagger-ui',
    validatorUrl: null,
    supportedSubmitMethods: [],
    docExpansion: 'list',
    deepLinking: false,
    displayRequestDuration: false,
    persistAuthorization: false,
    defaultModelsExpandDepth: 0,
    tagsSorter: 'alpha',
    operationsSorter: 'alpha'
  });
}
seletorApi.addEventListener('change', mostrarContrato);
mostrarContrato();

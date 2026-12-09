// Production: absolute URL of the deployed quiz-api (no trailing slash).
// The deploy workflow fills this in from the API_BASE_URL repository variable.
// When empty, API calls stay relative ('/api/...').
export const environment = {
  production: true,
  apiBaseUrl: ''
};

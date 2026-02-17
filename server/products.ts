/**
 * Stripe Products and Prices Configuration
 * Define all products and pricing tiers here for centralized management
 */

export const stripeProducts = {
  serviceDeposit: {
    name: "Depósito para Serviço",
    description: "Depósito inicial para confirmar solicitação de serviço",
  },
};

export const stripePrices = {
  // Dynamic pricing - prices are set per service request
  // Use the service price as the amount when creating checkout sessions
};

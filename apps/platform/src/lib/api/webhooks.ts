import type {
  WebhookJson,
  WebhookSecretResponse,
  WebhookTestResult,
} from "@/types/types";
import axios from "axios";

const webhooksPath = (businessId: string) =>
  `/api/businesses/${businessId}/webhooks`;

export async function getWebhooks(businessId: string) {
  return axios
    .get<WebhookJson[]>(webhooksPath(businessId))
    .then((response) => response.data);
}

export async function createWebhook(
  businessId: string,
  data: { name: string; url: string },
) {
  return axios
    .post<WebhookSecretResponse>(webhooksPath(businessId), data)
    .then((response) => response.data);
}

export async function updateWebhook(
  businessId: string,
  webhookId: string,
  data: { name?: string; url?: string; isActive?: boolean },
) {
  return axios
    .patch<WebhookJson>(`${webhooksPath(businessId)}/${webhookId}`, data)
    .then((response) => response.data);
}

export async function deleteWebhook(businessId: string, webhookId: string) {
  return axios
    .delete<{ message: string }>(`${webhooksPath(businessId)}/${webhookId}`)
    .then((response) => response.data);
}

export async function replaceWebhookSecret(
  businessId: string,
  webhookId: string,
) {
  return axios
    .post<WebhookSecretResponse>(
      `${webhooksPath(businessId)}/${webhookId}/secret`,
    )
    .then((response) => response.data);
}

export async function sendTestWebhook(businessId: string, webhookId: string) {
  return axios
    .post<WebhookTestResult>(`${webhooksPath(businessId)}/${webhookId}/test`)
    .then((response) => response.data);
}

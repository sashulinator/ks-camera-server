import axios, { type AxiosInstance, type CreateAxiosDefaults } from '../axios'

export type CreateHttpClientDefaults = CreateAxiosDefaults
export type HttpClient = Pick<AxiosInstance, 'defaults' | 'request'>

export function createHttpClient(config?: CreateHttpClientDefaults | undefined): HttpClient {
  return axios.create(config)
}

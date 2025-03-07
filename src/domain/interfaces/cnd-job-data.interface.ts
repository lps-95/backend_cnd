// src/domain/interfaces/cnd-job-data.interface.ts

/**
 * Interface que representa os dados necessários para a execução de um trabalho de consulta de CND.
 */
export interface CndJobData {
  /**
   * ID da consulta de CND que está sendo realizada.
   */
  consultationId: string;

  /**
   * ID da empresa que solicitou a consulta de CND.
   */
  companyId: string;

  /**
   * ID do órgão público que realizará a consulta.
   */
  organId: string;
}

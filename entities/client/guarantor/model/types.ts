export interface GuarantorPartyDto {
  id: string;
  first_name: string | null;
  middle_name: string | null;
  last_name: string | null;
  full_name: string | null;
  phone: string;
  iin: string | null;
}

export interface GuarantorContractStatusDto {
  guarantor_contract_signed: boolean;
  main_contract_signed: boolean;
  fully_signed: boolean;
}

export interface IncomingRequestDto {
  id: string;
  requestor: GuarantorPartyDto;
  reason: string | null;
  created_at: string;
}

export interface IncomingRequestsResponseDto {
  total: number;
  items: IncomingRequestDto[];
}

export interface MyGuarantorDto {
  id: string;
  guarantor: GuarantorPartyDto;
  contract: GuarantorContractStatusDto;
  created_at: string;
}

export interface MyGuarantorsResponseDto {
  total: number;
  items: MyGuarantorDto[];
}

export interface MyClientDto {
  id: string;
  client: GuarantorPartyDto;
  contract: GuarantorContractStatusDto;
  is_active: boolean;
  created_at: string;
}

export interface MyClientsResponseDto {
  total: number;
  items: MyClientDto[];
}

export interface AcceptRequestResponseDto {
  id: string;
  message: string;
}

export interface MessageResponseDto {
  message: string;
}

export type GuarantorContractType =
  | "guarantor_contract"
  | "guarantor_main_contract";

export interface GuarantorContractFileDto {
  contract_type: GuarantorContractType;
  file_name: string;
  file_url: string;
  uploaded_at: string;
}

export interface GuarantorContractsResponseDto {
  guarantor_contract: GuarantorContractFileDto | null;
  guarantor_main_contract: GuarantorContractFileDto | null;
}

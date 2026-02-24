import { gql } from "graphql-request";

export const SEND_CODE = gql`
  mutation SendCode($phone: String!, $firstName: String, $lastName: String, $middleName: String) {
    sendCode(phone: $phone, firstName: $firstName, lastName: $lastName, middleName: $middleName) {
      success
      message
    }
  }
`;

export const VERIFY_CODE = gql`
  mutation VerifyCode($phone: String!, $code: String!) {
    verifyCode(phone: $phone, code: $code) {
      accessToken
      refreshToken
    }
  }
`;

export const REFRESH_TOKEN = gql`
  mutation RefreshToken($refreshToken: String!) {
    refreshToken(refreshToken: $refreshToken) {
      accessToken
      refreshToken
      tokenType
    }
  }
`;

export const CHANGE_EMAIL = gql`
  mutation ChangeEmail($email: String!) {
    changeEmail(email: $email) {
      success
      message
    }
  }
`;

export const VERIFY_EMAIL_CHANGE = gql`
  mutation VerifyEmailChange($code: String!, $email: String!) {
    verifyEmailChange(code: $code, email: $email) {
      success
      message
    }
  }
`;

export const RESEND_EMAIL_CODE = gql`
  mutation ResendEmailCode {
    resendEmailCode {
      success
      message
    }
  }
`;

/**
 * DocumentUploadInput — bff identity.py DocumentUploadInput (camelCase in GraphQL).
 * All fields optional. Used for uploadDocuments mutation.
 */
export const UPLOAD_DOCUMENTS = gql`
  mutation UploadDocuments($input: DocumentUploadInput!) {
    uploadDocuments(input: $input) {
      id
      status
      financierStatus
      mvdStatus
    }
  }
`;

/**
 * User fields from bff_service/core/app/graphql/types/identity.py (User)
 * GraphQL schema exposes camelCase.
 */
export const GET_ME = gql`
  query Me {
    me {
      id
      shortId
      phone
      email
      firstName
      lastName
      middleName
      birthDate
      locale
      iin
      passportNumber
      driversLicenseExpiry
      isCitizenKz
      digitalSignature
      role
      autoClass
      canExitZone
      isPhoneVerified
      isEmailVerified
      isDocumentsUploaded
      isCertificatesUploaded
      isActive
      isBlocked
      emailStatus
      bounceCount
      lastBounceAt
      selfieUrl
      documentFrontUrl
      documentBackUrl
      rating
      lastActivityAt
      adminComment
      createdAt
      updatedAt
      isInformationsFilled
      userAgreementSigned
      consentSigned
      mainContractSigned
      isContractsSigned
      isPhotosUploaded
    }
  }
`;

/**
 * Application fields from identity.py (Application)
 */
export const GET_MY_APPLICATION = gql`
  query MyApplication {
    myApplication {
      id
      userId
      status
      financierStatus
      mvdStatus
      rejectionReason
      selfieWithLicenseUrl
      driversLicenseUrl
      idCardExpiry
      iin
      psychNeurologyCertificateUrl
      narcologyCertificateUrl
      pensionContributionsCertificateUrl
      financierReviewedBy
      financierReviewedAt
      mvdReviewedBy
      mvdReviewedAt
      createdAt
      updatedAt
    }
  }
`;

/**
 * RegistrationInfo from identity.py (RegistrationInfo)
 */
export const GET_REGISTRATION_INFO = gql`
  query RegistrationInfo {
    registrationInfo {
      stage
      isPhoneVerified
      isNameFilled
      isDocumentsUploaded
      isEmailVerified
      hasSelfie
      hasApplication
      applicationStatus
      role
      nextStep
    }
  }
`;

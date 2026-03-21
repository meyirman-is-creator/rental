import { mockState } from "@/entities/auth/api/mock-state";

const MOCK_DELAY = 300;

export async function setCitizenKz(
  isCitizenKz: boolean
): Promise<{ id: string; isCitizenKz: boolean }> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY));

  const user = mockState.updateUser({ isCitizenKz });

  return { id: user.id, isCitizenKz };
}

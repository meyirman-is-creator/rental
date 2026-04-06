import type { User, Application } from "../model/types";
import { EMPTY_USER, EMPTY_APPLICATION } from "./mock-data";

/**
 * Mock state lives only in memory — no localStorage persistence.
 * On page reload, state resets to empty so the flow can be tested multiple times.
 */
class MockState {
  private _user: User;
  private _application: Application;

  constructor() {
    this._user = { ...EMPTY_USER };
    this._application = { ...EMPTY_APPLICATION };
  }

  get user(): User {
    return { ...this._user };
  }

  get application(): Application {
    return { ...this._application };
  }

  updateUser(partial: Partial<User>): User {
    this._user = {
      ...this._user,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    return this.user;
  }

  updateApplication(partial: Partial<Application>): Application {
    this._application = {
      ...this._application,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    return this.application;
  }

  reset(): void {
    this._user = { ...EMPTY_USER, createdAt: new Date().toISOString() };
    this._application = {
      ...EMPTY_APPLICATION,
      createdAt: new Date().toISOString(),
    };
  }

  loadPreset(user: User, application?: Application): void {
    this._user = { ...user };
    this._application = application
      ? { ...application }
      : { ...EMPTY_APPLICATION };
  }
}

export const mockState = new MockState();

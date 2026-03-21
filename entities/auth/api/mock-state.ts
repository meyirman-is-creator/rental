import type { User, Application } from "../model/types";
import { EMPTY_USER, EMPTY_APPLICATION } from "./mock-data";

const STORAGE_KEY = "azv_mock_user";
const APP_STORAGE_KEY = "azv_mock_application";

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

class MockState {
  private _user: User;
  private _application: Application;

  constructor() {
    this._user = load(STORAGE_KEY, { ...EMPTY_USER });
    this._application = load(APP_STORAGE_KEY, { ...EMPTY_APPLICATION });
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
    save(STORAGE_KEY, this._user);
    return this.user;
  }

  updateApplication(partial: Partial<Application>): Application {
    this._application = {
      ...this._application,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    save(APP_STORAGE_KEY, this._application);
    return this.application;
  }

  reset(): void {
    this._user = { ...EMPTY_USER, createdAt: new Date().toISOString() };
    this._application = {
      ...EMPTY_APPLICATION,
      createdAt: new Date().toISOString(),
    };
    save(STORAGE_KEY, this._user);
    save(APP_STORAGE_KEY, this._application);
  }

  loadPreset(user: User, application?: Application): void {
    this._user = { ...user };
    this._application = application
      ? { ...application }
      : { ...EMPTY_APPLICATION };
    save(STORAGE_KEY, this._user);
    save(APP_STORAGE_KEY, this._application);
  }
}

export const mockState = new MockState();

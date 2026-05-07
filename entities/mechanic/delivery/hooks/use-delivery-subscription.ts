"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAppDispatch } from "@/shared/lib/hooks";
import { fetchDeliveryItems } from "../api/get-delivery-items";
import {
  setDeliveryConnected,
  setDeliveryItems,
  setDeliveryLastUpdated,
} from "../model/delivery.slice";

const POLL_MS = 20_000;

export function useDeliverySubscription() {
  const dispatch = useAppDispatch();
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    try {
      const items = await fetchDeliveryItems();
      if (!mountedRef.current) return;
      dispatch(setDeliveryItems(items));
      dispatch(setDeliveryLastUpdated(new Date().toISOString()));
      dispatch(setDeliveryConnected(true));
    } catch {
      if (mountedRef.current) dispatch(setDeliveryConnected(false));
    }
  }, [dispatch]);

  useEffect(() => {
    mountedRef.current = true;
    void refresh();
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(timer);
      dispatch(setDeliveryConnected(false));
    };
  }, [refresh, dispatch]);
}

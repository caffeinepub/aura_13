import { HttpAgent } from "@icp-sdk/core/agent";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { loadConfig } from "../config";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { StorageClient } from "../utils/StorageClient";

interface StorageContextValue {
  getImageUrl: (hash: string) => string;
  uploadImage: (
    file: File,
    onProgress?: (pct: number) => void,
  ) => Promise<string>;
  configLoaded: boolean;
}

interface LoadedConfig {
  storage_gateway_url: string;
  backend_canister_id: string;
  project_id: string;
  bucket_name: string;
  backend_host?: string;
}

const StorageContext = createContext<StorageContextValue>({
  getImageUrl: () => "",
  uploadImage: async () => "",
  configLoaded: false,
});

export function StorageProvider({ children }: { children: React.ReactNode }) {
  const { identity } = useInternetIdentity();
  const [cfg, setCfg] = useState<LoadedConfig | null>(null);

  useEffect(() => {
    loadConfig().then((c) =>
      setCfg({
        storage_gateway_url: c.storage_gateway_url,
        backend_canister_id: c.backend_canister_id,
        project_id: c.project_id,
        bucket_name: c.bucket_name,
        backend_host: c.backend_host,
      }),
    );
  }, []);

  const getImageUrl = useCallback(
    (hash: string) => {
      if (!hash || !cfg) return "";
      return `${cfg.storage_gateway_url}/v1/blob/?blob_hash=${encodeURIComponent(hash)}&owner_id=${encodeURIComponent(cfg.backend_canister_id)}&project_id=${encodeURIComponent(cfg.project_id)}`;
    },
    [cfg],
  );

  const uploadImage = useCallback(
    async (file: File, onProgress?: (pct: number) => void): Promise<string> => {
      const config = cfg || (await loadConfig());
      const agent = new HttpAgent({
        identity: identity ?? undefined,
        host: config.backend_host,
      });
      const storageClient = new StorageClient(
        config.bucket_name,
        config.storage_gateway_url,
        config.backend_canister_id,
        config.project_id,
        agent,
      );
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { hash } = await storageClient.putFile(bytes, onProgress);
      return hash;
    },
    [cfg, identity],
  );

  return (
    <StorageContext.Provider
      value={{ getImageUrl, uploadImage, configLoaded: !!cfg }}
    >
      {children}
    </StorageContext.Provider>
  );
}

export function useStorage() {
  return useContext(StorageContext);
}

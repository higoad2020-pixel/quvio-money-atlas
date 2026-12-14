import { adminModules, type AdminModuleKey } from "@/lib/admin";
import { EmptySource } from "./states";
export function AdminModule({ module }: { module: AdminModuleKey }) {
  const config = adminModules.find((item) => item.key === module);
  if (!config || !("source" in config)) return null;
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">{config.group.toUpperCase()}</span>
          <h1>{config.label}</h1>
          <p>Manage your platform with verified, connected records.</p>
        </div>
        <span className="admin-tag">Future phase</span>
      </div>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>{config.label} workspace</h2>
            <p>No records or actions are fabricated.</p>
          </div>
        </div>
        <EmptySource title={`${config.label} not connected`} source={config.source} />
      </section>
      <div className="admin-source-banner">
        <div>
          <strong>Read-only foundation</strong>
          <p>
            This module needs a live data source and server-authorized operations before it can be
            used. Existing investor workflows are unchanged.
          </p>
        </div>
      </div>
    </>
  );
}

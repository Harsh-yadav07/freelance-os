import type { Client } from "./dashboard-types";
import { supabase } from "./supabase";

export async function getClientsByUser(userId: string): Promise<Client[]> {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching clients:", error.message || error.code || error);
    return [];
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    name: row.name,
    project: row.project,
    status: row.status,
    lastContact: row.last_contact,
    followUp: row.follow_up,
  }));
}

export async function createClient(
  userId: string,
  client: Omit<Client, "id">
): Promise<Client | null> {
  const { data, error } = await supabase
    .from("clients")
    .insert([
      {
        user_id: userId,
        name: client.name,
        project: client.project,
        status: client.status,
        last_contact: client.lastContact,
        follow_up: client.followUp,
      },
    ])
    .select()
    .single();

  if (error) {
    // Provide detailed error information for debugging
    console.error("Error creating client:", {
      message: error.message,
      code: (error as any).code,
      details: (error as any).details,
      hint: (error as any).hint,
    });
    throw new Error(error.message || JSON.stringify(error));
  }

  if (!data) {
    console.error("createClient: no data returned from Supabase insert");
    throw new Error("No data returned from Supabase when creating client");
  }

  return {
    id: data.id,
    name: data.name,
    project: data.project,
    status: data.status,
    lastContact: data.last_contact,
    followUp: data.follow_up,
  };
}

function isValidIsoDate(value: string): boolean {
  if (typeof value !== "string") return false;
  const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!isoDateRegex.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export async function updateClient(
  clientId: string,
  patch: Partial<Omit<Client, "id">>
): Promise<Client> {
  if (typeof clientId !== "string" || clientId.trim() === "") {
    throw new Error("Invalid clientId provided to updateClient");
  }

  if (clientId.startsWith("c-temp-")) {
    throw new Error(
      "Cannot update temporary optimistic client ID before it is replaced with a real Supabase ID",
    );
  }

  const updateData: Record<string, any> = {};
  if (patch.name !== undefined) updateData.name = patch.name;
  if (patch.project !== undefined) updateData.project = patch.project;
  if (patch.status !== undefined) updateData.status = patch.status;
  if (patch.lastContact !== undefined)
    updateData.last_contact = patch.lastContact;
  if (patch.followUp !== undefined) {
    if (!isValidIsoDate(patch.followUp)) {
      throw new Error("Invalid follow_up date provided to updateClient");
    }
    updateData.follow_up = patch.followUp;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("updateClient called with empty patch");
  }

  try {
    const { data: sessionData, error: authError } = await supabase.auth.getSession();
    const authenticatedUserId = sessionData?.session?.user?.id ?? null;
    if (authError) {
      console.warn("Unable to read authenticated user ID before update", authError);
    }

    console.info("updateClient debug: before update", {
      clientId,
      clientIdType: typeof clientId,
      updateData,
      authenticatedUserId,
    });

    const { data: existing, error: existingError } = await supabase
      .from("clients")
      .select("*")
      .eq("id", clientId)
      .single();

    if (existingError) {
      console.error("Error checking existing client row before update", {
        clientId,
        message: existingError.message,
        code: (existingError as any).code,
        details: (existingError as any).details,
        hint: (existingError as any).hint,
      });
      throw new Error(existingError.message || JSON.stringify(existingError));
    }

    if (!existing) {
      console.error("Client row not found before update", { clientId });
      throw new Error("Client row not found before update");
    }

    const { data, error, count } = await supabase
      .from("clients")
      .update(updateData)
      .eq("id", clientId)
      .select("*", { count: "exact" })
      .single();

    console.info("updateClient debug: Supabase update response", {
      clientId,
      updateData,
      authenticatedUserId,
      data,
      error,
      affectedRowCount: count,
    });

    if (error) {
      console.error("Error updating client:", {
        message: error.message,
        code: (error as any).code,
        details: (error as any).details,
        hint: (error as any).hint,
      });
      throw new Error(error.message || JSON.stringify(error));
    }

    if (!data) {
      console.error("updateClient: no data returned from Supabase update", {
        clientId,
        updateData,
      });
      throw new Error("No data returned from Supabase when updating client");
    }

    return {
      id: data.id,
      name: data.name,
      project: data.project,
      status: data.status,
      lastContact: data.last_contact,
      followUp: data.follow_up,
    };
  } catch (error) {
    console.error("updateClient caught error:", error);
    throw error instanceof Error
      ? error
      : new Error(JSON.stringify(error, null, 2));
  }
}

export async function deleteClient(clientId: string): Promise<boolean> {
  const { error } = await supabase.from("clients").delete().eq("id", clientId);

  if (error) {
    console.error("Error deleting client:", error);
    return false;
  }

  return true;
}

export async function subscribeToClients(
  userId: string,
  callback: (clients: Client[]) => void
) {
  const subscription = supabase
    .from("clients")
    .on("*", async (payload) => {
      // Re-fetch all clients when any change occurs
      const clients = await getClientsByUser(userId);
      callback(clients);
    })
    .subscribe();

  return subscription;
}

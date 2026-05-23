import type { Project } from "./dashboard-types";
import { supabase } from "./supabase";

function mapProjectRow(row: any): Project {
  return {
    id: row.id,
    name: row.title,
    clientName: row.client_name,
    status: row.status,
    due: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    userId: row.user_id,
  };
}

function isValidIsoDate(value: string): boolean {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export async function getProjectsByUser(userId: string): Promise<Project[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", userId)
    .order("due_date", { ascending: true });

  if (error) {
    console.error("Error fetching projects:", {
      message: error.message,
      code: (error as any).code,
      details: (error as any).details,
      hint: (error as any).hint,
    });
    return [];
  }

  return (data || []).map(mapProjectRow);
}

export async function createProject(
  userId: string,
  project: Omit<Project, "id" | "createdAt" | "updatedAt" | "userId">
): Promise<Project> {
  if (!isValidIsoDate(project.due)) {
    throw new Error("Invalid due date format for project");
  }

  const { data, error } = await supabase
    .from("projects")
    .insert([
      {
        user_id: userId,
        title: project.name,
        client_name: project.clientName,
        status: project.status,
        due_date: project.due,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Error creating project:", {
      message: error.message,
      code: (error as any).code,
      details: (error as any).details,
      hint: (error as any).hint,
    });
    throw new Error(error.message || JSON.stringify(error));
  }

  if (!data) {
    console.error("createProject: no data returned from Supabase insert");
    throw new Error("No data returned from Supabase when creating project");
  }

  return mapProjectRow(data);
}

export async function updateProject(
  projectId: string,
  patch: Partial<Omit<Project, "id" | "createdAt" | "updatedAt" | "userId">>
): Promise<Project> {
  const updateData: Record<string, any> = {};
  if (patch.name !== undefined) updateData.title = patch.name;
  if (patch.clientName !== undefined) updateData.client_name = patch.clientName;
  if (patch.status !== undefined) updateData.status = patch.status;
  if (patch.due !== undefined) {
    if (!isValidIsoDate(patch.due)) {
      throw new Error("Invalid due date format for project");
    }
    updateData.due_date = patch.due;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("updateProject called with empty patch");
  }

  const { data, error } = await supabase
    .from("projects")
    .update(updateData)
    .eq("id", projectId)
    .select()
    .single();

  if (error) {
    console.error("Error updating project:", {
      message: error.message,
      code: (error as any).code,
      details: (error as any).details,
      hint: (error as any).hint,
    });
    throw new Error(error.message || JSON.stringify(error));
  }

  if (!data) {
    console.error("updateProject: no data returned from Supabase update", {
      projectId,
      updateData,
    });
    throw new Error("No data returned from Supabase when updating project");
  }

  return mapProjectRow(data);
}

export async function deleteProject(projectId: string): Promise<boolean> {
  const { error } = await supabase.from("projects").delete().eq("id", projectId);

  if (error) {
    console.error("Error deleting project:", {
      message: error.message,
      code: (error as any).code,
      details: (error as any).details,
      hint: (error as any).hint,
    });
    return false;
  }

  return true;
}

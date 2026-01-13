import { supabase } from './supabase';
import type { User } from '../types';

export interface LoginResponse {
  success: boolean;
  user?: User;
  error?: string;
}

/**
 * Login con Supabase - busca usuario en la tabla users
 */
export async function login(email: string, password: string): Promise<LoginResponse> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('password_hash', password) // En producción debería ser hash
      .single();

    if (error || !data) {
      return {
        success: false,
        error: 'Credenciales inválidas',
      };
    }

    console.log('✅ Usuario cargado desde BD:', data);

    const user: User = {
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role as 'admin' | 'tecnico',
      branch: data.branch, // ⭐ AGREGADO: Incluir sucursal del usuario
    };

    console.log('✅ Usuario procesado:', user);

    return {
      success: true,
      user,
    };
  } catch (error) {
    console.error('Error en login:', error);
    return {
      success: false,
      error: 'Error al iniciar sesión',
    };
  }
}

/**
 * Crear nuevo usuario (solo admin)
 */
export async function createUser(
  name: string,
  email: string,
  password: string,
  role: 'admin' | 'tecnico'
) {
  try {
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          name,
          email,
          password_hash: password, // En producción debería ser hash
          role,
        },
      ])
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      user: data,
    };
  } catch (error) {
    console.error('Error al crear usuario:', error);
    return {
      success: false,
      error: 'Error al crear usuario',
    };
  }
}

/**
 * Obtener todos los usuarios
 */
export async function getAllUsers() {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      users: data,
    };
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    return {
      success: false,
      error: 'Error al obtener usuarios',
    };
  }
}

/**
 * Actualizar usuario
 */
export async function updateUser(
  userId: string,
  updates: {
    name?: string;
    email?: string;
    password?: string;
    role?: 'admin' | 'tecnico';
  }
) {
  try {
    const updateData: any = {};
    if (updates.name) updateData.name = updates.name;
    if (updates.email) updateData.email = updates.email;
    if (updates.password) updateData.password_hash = updates.password;
    if (updates.role) updateData.role = updates.role;

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      user: data,
    };
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    return {
      success: false,
      error: 'Error al actualizar usuario',
    };
  }
}

/**
 * Eliminar usuario
 */
export async function deleteUser(userId: string) {
  try {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    return {
      success: false,
      error: 'Error al eliminar usuario',
    };
  }
}

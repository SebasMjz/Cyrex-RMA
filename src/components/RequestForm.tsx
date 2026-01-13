import { useState, useEffect } from 'react';
import { Upload, Video, Image as ImageIcon, Phone, Hash, MapPin, FileText, CheckCircle, Loader2, X } from 'lucide-react';
import type { Branch } from '../types';
import { createRMARequest } from '../lib/rmaService';
import { supabase } from '../lib/supabase';

// Función para comprimir imágenes
async function compressImage(file: File, maxSizeMB: number = 5): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Reducir dimensiones si la imagen es muy grande
        const maxDimension = 1920; // Max width/height
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        // Empezar con calidad 0.8 y reducir si es necesario
        let quality = 0.8;
        const tryCompress = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Error al comprimir imagen'));
                return;
              }

              const sizeMB = blob.size / 1024 / 1024;

              // Si es menor a maxSizeMB o ya estamos en calidad muy baja, usar este resultado
              if (sizeMB <= maxSizeMB || quality <= 0.3) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                console.log(`Imagen comprimida: ${(file.size / 1024 / 1024).toFixed(2)}MB → ${sizeMB.toFixed(2)}MB`);
                resolve(compressedFile);
              } else {
                // Reducir calidad y reintentar
                quality -= 0.1;
                tryCompress();
              }
            },
            'image/jpeg',
            quality
          );
        };

        tryCompress();
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

// Función para validar tamaño de video
function validateVideoSize(file: File, maxSizeMB: number = 5): boolean {
  const sizeMB = file.size / 1024 / 1024;
  return sizeMB <= maxSizeMB;
}

// Función para subir archivos a Supabase Storage
async function uploadFileToStorage(file: File, type: 'image' | 'video'): Promise<string | null> {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${type}_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${type}s/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('rma-media')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Error al subir archivo:', uploadError);
      return null;
    }

    // Obtener la URL pública
    const { data } = supabase.storage
      .from('rma-media')
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error('Error en uploadFileToStorage:', error);
    return null;
  }
}

export default function RequestForm() {
  const [formData, setFormData] = useState({
    productName: '',
    serialNumber: '',
    phoneNumber: '',
    description: '',
    branch: '' as Branch | '',
  });
  const [images, setImages] = useState<File[]>([]);
  const [videos, setVideos] = useState<File[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [branches, setBranches] = useState<string[]>([]);

  // Cargar sucursales desde la base de datos
  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .select('name')
        .eq('active', true)
        .order('name', { ascending: true });

      if (error) throw error;
      setBranches(data?.map(b => b.name) || []);
    } catch (error) {
      console.error('Error loading branches:', error);
      // Fallback a sucursales por defecto si falla
      setBranches(['Antezana - Cochabamba', 'América - Cochabamba', 'Santa Cruz']);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      // Validar tamaño antes de agregar
      const oversizedFiles = files.filter(f => f.size / 1024 / 1024 > 5);
      if (oversizedFiles.length > 0) {
        alert(`${oversizedFiles.length} imagen(es) serán comprimidas automáticamente para cumplir con el límite de 5MB.`);
      }
      // Agregar nuevas imágenes a las existentes
      setImages(prev => [...prev, ...files]);
    }
    // Resetear el input para poder seleccionar el mismo archivo nuevamente
    e.target.value = '';
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      // Validar tamaño de videos
      const oversizedVideos = files.filter(f => f.size / 1024 / 1024 > 5);
      if (oversizedVideos.length > 0) {
        const videoNames = oversizedVideos.map(f => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`).join(', ');
        alert(`Los siguientes videos exceden 5MB y NO se podrán subir:\n${videoNames}\n\nPor favor, comprime estos videos antes de subirlos.`);
        // Solo agregar videos que cumplan el límite
        const validVideos = files.filter(f => f.size / 1024 / 1024 <= 5);
        setVideos(prev => [...prev, ...validVideos]);
      } else {
        // Agregar nuevos videos a los existentes
        setVideos(prev => [...prev, ...files]);
      }
    }
    // Resetear el input para poder seleccionar el mismo archivo nuevamente
    e.target.value = '';
  };

  const removeVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setUploadProgress('Preparando...');

    try {
      // Subir imágenes (con compresión)
      setUploadProgress(`Procesando ${images.length} imagen(es)...`);
      const imageUrls: string[] = [];
      for (let i = 0; i < images.length; i++) {
        setUploadProgress(`Comprimiendo imagen ${i + 1} de ${images.length}...`);
        // Comprimir imagen si es necesario
        const compressedImage = await compressImage(images[i], 5);

        setUploadProgress(`Subiendo imagen ${i + 1} de ${images.length}...`);
        const url = await uploadFileToStorage(compressedImage, 'image');
        if (url) {
          imageUrls.push(url);
        }
      }

      // Subir videos (validar tamaño)
      const videoUrls: string[] = [];
      if (videos.length > 0) {
        setUploadProgress(`Subiendo ${videos.length} video(s)...`);
        for (let i = 0; i < videos.length; i++) {
          // Validar que el video no sea muy grande
          if (!validateVideoSize(videos[i], 5)) {
            console.error(`Video ${videos[i].name} excede 5MB, omitiendo...`);
            continue;
          }

          setUploadProgress(`Subiendo video ${i + 1} de ${videos.length}...`);
          const url = await uploadFileToStorage(videos[i], 'video');
          if (url) {
            videoUrls.push(url);
          }
        }
      }

      // Crear la solicitud
      setUploadProgress('Creando solicitud...');
      const response = await createRMARequest(
        formData.productName,
        formData.serialNumber,
        formData.phoneNumber,
        formData.description,
        formData.branch as string,
        imageUrls,
        videoUrls
      );

      setIsSubmitting(false);
      setUploadProgress('');

      if (response.success) {
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          setFormData({
            productName: '',
            serialNumber: '',
            phoneNumber: '',
            description: '',
            branch: '',
          });
          setImages([]);
          setVideos([]);
        }, 3000);
      } else {
        alert(response.error || 'Error al crear solicitud');
      }
    } catch (error) {
      console.error('Error en handleSubmit:', error);
      alert('Error al procesar la solicitud');
      setIsSubmitting(false);
      setUploadProgress('');
    }
  };

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="bg-gray-900 border border-green-500/30 rounded-2xl shadow-2xl shadow-green-500/20 p-8 max-w-md w-full text-center">
          <div className="mb-4 flex justify-center">
            <div className="bg-green-500/20 rounded-full p-4">
              <CheckCircle className="w-16 h-16 text-green-400" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Solicitud Enviada</h2>
          <p className="text-gray-400">
            Tu solicitud de RMA ha sido registrada exitosamente. Te contactaremos pronto.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-gray-900 border border-yellow-400/20 rounded-2xl shadow-2xl shadow-yellow-400/10 p-6 sm:p-8">
        {/* Logo Header */}
        <div className="flex items-center justify-center mb-6">
          <img
            src="/cyrex-logo.png"
            alt="Cyrex Store"
            className="h-16 w-auto object-contain"
          />
        </div>

        <div className="mb-6">
          <h2 className="text-3xl font-bold text-white mb-2">Nueva Solicitud RMA</h2>
          <p className="text-gray-400">Completa el formulario para registrar un producto en mal estado</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              <FileText className="w-4 h-4 inline mr-1 text-yellow-400" />
              Nombre del Producto
            </label>
            <input
              type="text"
              required
              value={formData.productName}
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
              className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all placeholder-gray-500"
              placeholder="Ej: Laptop HP Pavilion, Mouse Logitech G502, etc."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                <Hash className="w-4 h-4 inline mr-1 text-yellow-400" />
                Número de Serie
              </label>
              <input
                type="text"
                required
                value={formData.serialNumber}
                onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all placeholder-gray-500"
                placeholder="SN123456789"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                <Phone className="w-4 h-4 inline mr-1 text-yellow-400" />
                Número de Celular
              </label>
              <input
                type="tel"
                required
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all placeholder-gray-500"
                placeholder="591 12345678 o 12345678"
              />
              <p className="text-xs text-gray-500 mt-1">
                Ejemplo: 591 77947379 (con código de país) o 77947379
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              <MapPin className="w-4 h-4 inline mr-1 text-yellow-400" />
              Sucursal de Compra
            </label>
            <select
              required
              value={formData.branch}
              onChange={(e) => setFormData({ ...formData, branch: e.target.value as Branch })}
              className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all"
            >
              <option value="" className="bg-gray-800">Selecciona una sucursal</option>
              {branches.map((branch) => (
                <option key={branch} value={branch} className="bg-gray-800">
                  {branch}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              <FileText className="w-4 h-4 inline mr-1 text-yellow-400" />
              Descripción del Problema
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 bg-gray-800 border-2 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all resize-none placeholder-gray-500"
              placeholder="Describe el problema del producto..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                <ImageIcon className="w-4 h-4 inline mr-1 text-yellow-400" />
                Imágenes del Producto
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-gray-700 bg-gray-800/50 rounded-lg cursor-pointer hover:border-yellow-400 hover:bg-yellow-400/5 transition-all"
                >
                  <div className="text-center">
                    <Upload className="w-8 h-8 mx-auto text-gray-500 mb-2" />
                    <p className="text-sm text-gray-400">
                      {images.length > 0 ? `${images.length} imagen(es)` : 'Cargar imágenes'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Compresión automática a 5MB</p>
                  </div>
                </label>
              </div>
              {/* Preview de imágenes */}
              {images.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {images.map((image, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg border-2 border-gray-700"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Eliminar imagen"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <p className="text-xs text-gray-400 mt-1 truncate">{image.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                <Video className="w-4 h-4 inline mr-1 text-yellow-400" />
                Videos del Producto
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="video/*"
                  multiple
                  onChange={handleVideoChange}
                  className="hidden"
                  id="video-upload"
                />
                <label
                  htmlFor="video-upload"
                  className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-gray-700 bg-gray-800/50 rounded-lg cursor-pointer hover:border-yellow-400 hover:bg-yellow-400/5 transition-all"
                >
                  <div className="text-center">
                    <Upload className="w-8 h-8 mx-auto text-gray-500 mb-2" />
                    <p className="text-sm text-gray-400">
                      {videos.length > 0 ? `${videos.length} video(s)` : 'Cargar videos'}
                      <p className="text-xs text-gray-500 mt-1">Máximo 5MB por video</p>
                    </p>
                  </div>
                </label>
              </div>
              {/* Preview de videos */}
              {videos.length > 0 && (
                <div className="mt-3 space-y-2">
                  {videos.map((video, index) => (
                    <div key={index} className="relative group flex items-center bg-gray-800 border-2 border-gray-700 rounded-lg p-2">
                      <Video className="w-8 h-8 text-yellow-400 mr-3 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-300 truncate">{video.name}</p>
                        <p className="text-xs text-gray-500">{(video.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeVideo(index)}
                        className="ml-2 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Eliminar video"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-4 rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-yellow-400/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
              {isSubmitting ? uploadProgress || 'Enviando...' : 'Enviar Solicitud'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

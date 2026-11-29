'use client';

import { hardNavigate } from '@/lib/hard-navigation.client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatCurrency } from '@/lib/formatters';
import { integerInRange, publishProgress } from '../utils/publish-display';
import type { FormEvent } from 'react';

import {
  Package,
  FileText,
  MapPin,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  LockKeyhole,
  ImagePlus,
  FolderOpen,
  ArrowRight,
  BookOpen,
  ClipboardList,
  Circle,
  Eye,
  ShieldCheck,
} from 'lucide-react';

import { flashSuccess } from '@/components/providers/FeedbackProvider';

import { Button } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';
import { mediaConfig } from '@/config/media';

import type { CreateProductInput } from '../schemas/product.schema';

import {
  ACADEMIC_RESOURCE_LABELS,
  PRODUCT_CONDITION_LABELS,
  DIFFICULTY_LABELS,
} from '../constants/product.constants';

import type {
  ProductType,
  ProductCondition,
  AcademicResourceType,
  DigitalFileFormat,
  DifficultyLevel,
} from '../types/marketplace';

interface PublishCategory {
  id: string;
  name: string;
  attributeKeys: string[];
}

interface PublishProductFormProps {
  categories: PublishCategory[];
  productId?: string;
  initialData?: CreateProductInput;
}

interface ProductResponse {
  message?: string;
  errors?: Record<string, string[] | undefined>;
  data?: {
    id?: string;
    slug?: string;
    status?: string;
  };
}

const attributeLabels: Record<string, string> = {
  brand: 'Marca',
  model: 'Modelo',
  author: 'Autor',
  publisher: 'Editorial',
  edition: 'Edición',
  isbn: 'ISBN',
  calculatorType: 'Tipo de calculadora',
  manufacturer: 'Fabricante',
  reference: 'Referencia',
  technicalSpecifications: 'Especificaciones técnicas',
  includedAccessories: 'Accesorios incluidos',
  includedComponents: 'Componentes incluidos',
  materialType: 'Tipo de material',
  dimensions: 'Dimensiones',
  additionalDetails: 'Detalles adicionales',
};

const inputClassName =
  'w-full rounded-lg border border-input-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus:border-focus-ring focus:ring-2 focus:ring-focus-ring/20 disabled:cursor-not-allowed disabled:opacity-60';

const sectionClassName = 'scroll-mt-5 space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6';

function SectionTitle({ icon: Icon, title, description }: { icon: typeof Package; title: string; description?: string }) {
  return <div className="flex items-start gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-6" aria-hidden="true"/></div><div className="min-w-0"><h2 className="text-lg font-bold">{title}</h2>{description&&<p className="mt-1 text-sm text-muted">{description}</p>}</div></div>;
}

function optionalNumber(value: string) {
  return value.trim() === '' ? undefined : Number(value);
}

export function PublishProductForm({
  categories,
  productId,
  initialData,
}: PublishProductFormProps) {
  const isEditing = Boolean(productId);

  const physicalData = initialData?.type === 'physical' ? initialData : undefined;

  const digitalData = initialData?.type === 'digital' ? initialData : undefined;

  // ==========================================
  // INFORMACIÓN COMERCIAL
  // ==========================================

  const [type, setType] = useState<ProductType>(initialData?.type ?? 'physical');

  const [categoryId, setCategoryId] = useState(initialData?.categoryId ?? '');

  const [title, setTitle] = useState(initialData?.title ?? '');

  const [description, setDescription] = useState(initialData?.description ?? '');

  const [price, setPrice] = useState(initialData ? String(initialData.price) : '');

  const [attributes, setAttributes] = useState<Record<string, string>>(
    initialData?.attributes ?? {},
  );

  // ==========================================
  // PRODUCTOS FÍSICOS
  // ==========================================

  const [condition, setCondition] = useState<ProductCondition>(physicalData?.condition ?? 'good');

  const [stock, setStock] = useState(String(physicalData?.stock ?? 1));

  const [defects, setDefects] = useState(physicalData?.defects ?? '');

  // ==========================================
  // RECURSOS DIGITALES
  // ==========================================

  const [resourceType, setResourceType] = useState<AcademicResourceType>(
    digitalData?.resourceType ?? 'study-guide',
  );

  const [fileFormat, setFileFormat] = useState<DigitalFileFormat>(digitalData?.fileFormat ?? 'PDF');

  const [difficulty, setDifficulty] = useState<DifficultyLevel | ''>(digitalData?.difficulty ?? '');

  const [language, setLanguage] = useState(digitalData?.language ?? 'Español');

  const [pageCount, setPageCount] = useState(String(digitalData?.pageCount ?? ''));

  const [exerciseCount, setExerciseCount] = useState(String(digitalData?.exerciseCount ?? ''));

  // ==========================================
  // INFORMACIÓN ACADÉMICA
  // ==========================================

  const [facultyName,setFacultyName]=useState(initialData?.academicFacultyName ?? '');
  const [programName,setProgramName]=useState(initialData?.academicProgramName ?? '');
  const [subjectName,setSubjectName]=useState(initialData?.academicSubjectName ?? '');
  const [topics, setTopics] = useState(initialData?.topics.join(', ') ?? '');

  const [semester, setSemester] = useState(String(initialData?.recommendedSemester ?? ''));

  // ==========================================
  // ESTADOS DEL FORMULARIO
  // ==========================================

  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const submitLock = useRef(false);
  const [error, setError] = useState('');

  const selectedCategory = categories.find((category) => category.id === categoryId);

  const progress = publishProgress({ categorySelected: !!selectedCategory, title, description, price, type, stock, language });
  const topicList = topics.split(',').map(topic => topic.trim()).filter(Boolean);
  const validPrice = integerInRange(price, 1000, 100000000);

  // ==========================================
  // CAMBIAR TIPO DE PRODUCTO
  // ==========================================

  function changeType(value: ProductType) {
    if (isEditing || value === type) return;

    setType(value);
    setCategoryId('');
    setAttributes({});
    setError('');
  }

  // ==========================================
  // CAMBIAR CATEGORÍA
  // ==========================================

  function changeCategory(value: string) {
    if (value === categoryId) return;

    setCategoryId(value);
    setAttributes({});
    setError('');
  }

  // ==========================================
  // CREAR O ACTUALIZAR PUBLICACIÓN
  // ==========================================

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading || submitLock.current) return;

    setError('');

    if (isEditing && !initialData) {
      setError('No se pudieron cargar los datos de la publicación.');

      return;
    }

    if (!selectedCategory) {
      setError('Selecciona una categoría válida.');
      return;
    }

    const normalizedTopics = topics
      .split(',')
      .map((topic) => topic.trim())
      .filter(Boolean);

    if (normalizedTopics.length > 15) {
      setError('Puedes registrar un máximo de 15 temas relacionados.');

      return;
    }

    if (normalizedTopics.some((topic) => topic.length > 100)) {
      setError('Cada tema debe tener un máximo de 100 caracteres.');

      return;
    }

    submitLock.current = true;
    setLoading(true);

    const filteredAttributes = Object.fromEntries(
      Object.entries(attributes)
        .filter(
          ([key, value]) => selectedCategory.attributeKeys.includes(key) && value.trim() !== '',
        )
        .map(([key, value]) => [key, value.trim()]),
    );

    const commonData = {
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      categoryId,

      academicFacultyName: facultyName.trim(),
      academicProgramName: programName.trim(),
      academicSubjectName: subjectName.trim(),
      academicProgramId: initialData?.academicProgramId,

      subjectId: initialData?.subjectId,

      topics: normalizedTopics,

      recommendedSemester: optionalNumber(semester),

      attributes: filteredAttributes,
    };

    const payload: CreateProductInput =
      type === 'physical'
        ? {
            ...commonData,

            type: 'physical',

            condition,
            stock: Number(stock),

            defects: defects.trim() || undefined,
          }
        : {
            ...commonData,

            type: 'digital',

            resourceType,
            fileFormat,

            difficulty: difficulty || undefined,

            language: language.trim(),

            pageCount: optionalNumber(pageCount),

            exerciseCount: optionalNumber(exerciseCount),
          };

    let navigating = false;
    try {
      const endpoint = isEditing
        ? `/api/v1/users/me/products/${encodeURIComponent(productId!)}`
        : '/api/v1/products';

      const response = await fetch(endpoint, {
        method: isEditing ? 'PATCH' : 'POST',

        credentials: 'same-origin',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify(payload),
      });

      const result: ProductResponse = await response.json().catch(() => ({}));

      // Sesión expirada

      if (response.status === 401) {
        hardNavigate('/iniciar-sesion');
        navigating = true;
        return;
      }

      // Errores de validación o del servidor

      if (!response.ok) {
        const firstFieldError = Object.values(result.errors ?? {})
          .flat()
          .find((message): message is string => typeof message === 'string');

        setError(
          firstFieldError ||
            result.message ||
            (isEditing
              ? 'No se pudo actualizar la publicación.'
              : 'No se pudo crear la publicación.'),
        );

        return;
      }

      // ========================================
      // PUBLICACIÓN EDITADA
      // ========================================

      flashSuccess(isEditing ? 'Cambios guardados correctamente.' : 'Publicación guardada correctamente.');

      if (isEditing) {
        hardNavigate('/mi-cuenta/publicaciones');
        navigating = true;

        return;
      }

      // ========================================
      // PUBLICACIÓN NUEVA
      // ========================================

      const createdProductId = result.data?.id;

      if (typeof createdProductId === 'string' && createdProductId.length > 0) {
        hardNavigate(
          `/mi-cuenta/publicaciones/${encodeURIComponent(createdProductId)}/archivos`,
        );
        navigating = true;

        return;
      }

      // Redirección alternativa

      hardNavigate('/mi-cuenta/publicaciones');
      navigating = true;
    } catch {
      setError('No se pudo conectar con UniMarket. Inténtalo nuevamente.');
    } finally {
      if (!navigating) { submitLock.current = false; setLoading(false); }
    }
  }

  // ==========================================
  // INTERFAZ DEL FORMULARIO
  // ==========================================

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
      <aside className="min-w-0 space-y-4 lg:order-2 lg:sticky lg:top-5">
        <section className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-bold"><ClipboardList className="size-5"/> Campos esenciales</h2><span className="text-sm font-bold tabular-nums">{progress.completed}/{progress.total}</span></div>
          <progress aria-label="Campos esenciales completos" className="h-2 w-full accent-primary" value={progress.completed} max={progress.total}/>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">{progress.checks.map(check=><a key={check.label} href={`#${check.target}`} className="flex items-center gap-2 rounded-lg py-1 text-sm hover:underline">{check.done?<CheckCircle2 className="size-4 shrink-0 text-success"/>:<Circle className="size-4 shrink-0 text-muted"/>}{check.label}</a>)}</div>
          <p className="text-xs leading-relaxed text-muted">Indicador orientativo. Los datos y archivos se validan al guardar.</p>
        </section>
        <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="flex items-center gap-2 bg-secondary px-4 py-3 text-sm font-bold text-white"><Eye className="size-5 text-primary"/> Vista previa</div>
          <div className="relative flex h-32 items-center justify-center bg-accent"><span className="absolute left-3 top-3 rounded-full bg-surface px-3 py-1 text-xs font-bold">{type==='physical'?'Físico':'Digital'}</span>{type==='physical'?<Package className="size-12 text-secondary"/>:<FileText className="size-12 text-secondary"/>}</div>
          <div className="space-y-3 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted wrap-anywhere">{selectedCategory?.name||'Sin categoría'}</p><p className="wrap-anywhere text-lg font-bold">{title.trim()||'Título de tu producto'}</p><p className="text-2xl font-bold tabular-nums">{validPrice?formatCurrency(Number(price)):'Precio por definir'}</p><p className="line-clamp-3 whitespace-pre-wrap wrap-anywhere text-sm text-muted">{description.trim()||'Tu descripción aparecerá aquí.'}</p><div className="flex flex-wrap gap-2 text-xs">{type==='physical'?<><span className="rounded-lg bg-background px-2 py-1">{PRODUCT_CONDITION_LABELS[condition]}</span><span className="rounded-lg bg-background px-2 py-1">{integerInRange(stock,1,1000)?`${stock} unidades`:'Inventario por definir'}</span></>:<><span className="rounded-lg bg-background px-2 py-1">{fileFormat}</span><span className="rounded-lg bg-background px-2 py-1">{ACADEMIC_RESOURCE_LABELS[resourceType]}</span></>}</div>{subjectName.trim()&&<p className="text-xs wrap-anywhere text-muted">Asignatura: {subjectName.trim()}</p>}<p className="border-t border-border pt-3 text-xs text-muted">Previsualización de los datos, sin fotografías. No representa una publicación activa.</p></div>
        </section>
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-4 text-sm"><ShieldCheck className="size-5 shrink-0 text-success"/><div><p className="font-bold">Publica con responsabilidad</p><p className="mt-1 text-xs text-muted">Describe el producto con precisión y comparte únicamente materiales cuya venta esté autorizada.</p><Link href="/informacion/uso-aceptable" className="mt-2 inline-block text-xs font-semibold underline">Consultar uso aceptable</Link></div></div>
      </aside>
      <div className="min-w-0 space-y-5 lg:order-1 lg:row-start-1">
        <nav aria-label="Secciones del formulario" className="flex flex-wrap gap-2 rounded-xl border border-border bg-surface p-3 text-xs font-semibold">
          {[["Tipo","publicacion-tipo"],["Datos","publicacion-datos"],["Detalles","publicacion-detalles"],["Información académica","publicacion-academica"],["Archivos","publicacion-archivos"]].map(([label,id])=><a key={id} href={`#${id}`} className="rounded-lg bg-background px-3 py-2 hover:bg-accent">{label}</a>)}
        </nav>
      <fieldset disabled={loading} className="min-w-0 space-y-6">
        {/* ================================== */}
        {/* TIPO DE PUBLICACIÓN */}
        {/* ================================== */}

        <section id="publicacion-tipo" className={sectionClassName}>
          <div>
            <SectionTitle icon={Package} title={isEditing?'Tipo de publicación':'¿Qué quieres vender?'} description="Selecciona la modalidad de venta de tu publicación."/>

            {isEditing && (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                <LockKeyhole className="size-4 shrink-0" aria-hidden="true" />
                El tipo de una publicación existente no puede modificarse.
              </p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={isEditing}
              aria-pressed={type === 'physical'}
              onClick={() => changeType('physical')}
              className={`relative rounded-xl border-2 p-5 text-left transition ${
                type === 'physical'
                  ? 'border-primary bg-accent shadow-sm'
                  : 'border-border hover:border-primary'
              } ${isEditing && type !== 'physical' ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              <Package className="mb-3 size-8" aria-hidden="true" />

              <span className="block font-semibold">Producto físico</span>

              <span className="mt-1 block text-sm text-muted">
                Entrega presencial en el campus.
              </span>

              {type === 'physical' && (
                <CheckCircle2 className="absolute right-3 top-3 size-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              disabled={isEditing}
              aria-pressed={type === 'digital'}
              onClick={() => changeType('digital')}
              className={`relative rounded-xl border-2 p-5 text-left transition ${
                type === 'digital'
                  ? 'border-primary bg-accent shadow-sm'
                  : 'border-border hover:border-primary'
              } ${isEditing && type !== 'digital' ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              <FileText className="mb-3 size-8" aria-hidden="true" />

              <span className="block font-semibold">Recurso digital</span>

              <span className="mt-1 block text-sm text-muted">Descarga después del pago.</span>

              {type === 'digital' && (
                <CheckCircle2 className="absolute right-3 top-3 size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </section>

        {/* ================================== */}
        {/* INFORMACIÓN COMERCIAL */}
        {/* ================================== */}

        <section id="publicacion-datos" className={sectionClassName}>
          <SectionTitle icon={ClipboardList} title="Información del producto" description="Los datos principales que verá el comprador. Todos los campos de esta sección son obligatorios."/>

          <label className="block space-y-2">
            <span className="text-sm font-medium">Categoría</span>

            <select
              value={categoryId}
              onChange={(event) => changeCategory(event.target.value)}
              required
              className={inputClassName}
            >
              <option value="">Selecciona una categoría</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium">Título del producto</span>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={
                type === 'physical'
                  ? 'Ej. Calculadora científica Casio'
                  : 'Ej. Guía de cálculo diferencial'
              }
              minLength={5}
              maxLength={150}
              required
              className={inputClassName}
            />
            <span className="block text-xs text-muted">{title.length}/150 caracteres · Mínimo 5</span>
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium">Descripción</span>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe las características del producto..."
              rows={5}
              minLength={20}
              maxLength={5000}
              required
              className={inputClassName}
            />

            <span className="block text-xs text-muted">{description.length}/5000 caracteres · Mínimo 20</span>
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium">Precio (COP)</span>

            <input
              type="number"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              min={1000}
              max={100000000}
              step={1}
              placeholder="15000"
              required
              className={inputClassName}
            />

            <span className="block text-xs text-muted">
              Ingresa el precio en pesos colombianos, sin puntos ni comas.
            </span>
          </label>
        </section>

        {/* ================================== */}
        {/* ATRIBUTOS DE LA CATEGORÍA */}
        {/* ================================== */}

        {selectedCategory && selectedCategory.attributeKeys.length > 0 && (
          <section className={sectionClassName}>
            <SectionTitle icon={ClipboardList} title="Características específicas" description="Completa los atributos opcionales de la categoría seleccionada."/>

            <div className="grid gap-4 sm:grid-cols-2">
              {selectedCategory.attributeKeys.map((attribute) => (
                <label key={attribute} className="block space-y-2">
                  <span className="text-sm font-medium">
                    {attributeLabels[attribute] ?? attribute}
                  </span>

                  <input
                    type="text"
                    value={attributes[attribute] ?? ''}
                    onChange={(event) =>
                      setAttributes((previous) => ({
                        ...previous,

                        [attribute]: event.target.value,
                      }))
                    }
                    maxLength={500}
                    placeholder="Opcional"
                    className={inputClassName}
                  />
                </label>
              ))}
            </div>
          </section>
        )}

        {/* ================================== */}
        {/* PRODUCTOS FÍSICOS */}
        {/* ================================== */}

        {type === 'physical' && (
          <section id="publicacion-detalles" className={sectionClassName}>
            <SectionTitle icon={Package} title="Estado e inventario" description="Indica la condición real y las unidades que tienes disponibles."/>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-sm font-medium">Estado del producto</span>

                <select
                  value={condition}
                  onChange={(event) => setCondition(event.target.value as ProductCondition)}
                  className={inputClassName}
                >
                  {Object.entries(PRODUCT_CONDITION_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium">Cantidad disponible</span>

                <input
                  type="number"
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  min={1}
                  max={1000}
                  step={1}
                  required
                  className={inputClassName}
                />
              </label>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Defectos o detalles adicionales</span>

              <textarea
                value={defects}
                onChange={(event) => setDefects(event.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Describe cualquier defecto o señal de uso."
                className={inputClassName}
              />
            </label>

            <div className="flex items-start gap-3 rounded-lg bg-accent p-4 text-accent-foreground">
              <MapPin className="mt-1 size-5 shrink-0" aria-hidden="true" />

              <div>
                <p className="font-semibold">Entrega presencial</p>

                <p className="mt-1 text-sm">
                  {siteConfig.university.name}
                  {' — Sede '}
                  {siteConfig.campus.name}.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ================================== */}
        {/* RECURSOS DIGITALES */}
        {/* ================================== */}

        {type === 'digital' && (
          <section id="publicacion-detalles" className={sectionClassName}>
            <SectionTitle icon={FileText} title="Información del recurso digital" description="Define el formato, nivel y contenido que recibirá el comprador."/>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Tipo de recurso académico</span>

              <select
                value={resourceType}
                onChange={(event) => setResourceType(event.target.value as AcademicResourceType)}
                className={inputClassName}
              >
                {Object.entries(ACADEMIC_RESOURCE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-sm font-medium">Formato del archivo</span>

                <select
                  value={fileFormat}
                  disabled={isEditing}
                  onChange={(event) => setFileFormat(event.target.value as DigitalFileFormat)}
                  className={inputClassName}
                >
                  {mediaConfig.digital.allowedFormats.map((format) => (
                    <option key={format} value={format}>
                      {format}
                    </option>
                  ))}
                </select>

                {isEditing && (
                  <span className="flex items-center gap-1 text-xs text-muted">
                    <LockKeyhole className="size-3" aria-hidden="true" />
                    El formato no puede modificarse.
                  </span>
                )}
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium">Idioma</span>

                <input
                  type="text"
                  value={language}
                  onChange={(event) => setLanguage(event.target.value)}
                  minLength={2}
                  maxLength={50}
                  required
                  className={inputClassName}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium">Número de páginas</span>

                <input
                  type="number"
                  value={pageCount}
                  onChange={(event) => setPageCount(event.target.value)}
                  min={1}
                  max={10000}
                  step={1}
                  placeholder="Opcional"
                  className={inputClassName}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium">Número de ejercicios</span>

                <input
                  type="number"
                  value={exerciseCount}
                  onChange={(event) => setExerciseCount(event.target.value)}
                  min={1}
                  max={10000}
                  step={1}
                  placeholder="Opcional"
                  className={inputClassName}
                />
              </label>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-medium">Nivel de dificultad</span>

              <select
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value as DifficultyLevel | '')}
                className={inputClassName}
              >
                <option value="">Sin especificar</option>

                {Object.entries(DIFFICULTY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-start gap-3 rounded-lg bg-info-background p-4 text-sm text-info-foreground">
              <FileText className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

              <div className="space-y-2">
                <p className="font-semibold">Archivo del recurso digital</p>

                <p>
                  {isEditing
                    ? 'Puedes consultar y gestionar el archivo digital desde Mis publicaciones.'
                    : 'Tu publicación quedará como borrador hasta que cargues el archivo digital en el siguiente paso.'}
                </p>

                <p>
                  Formato seleccionado: {fileFormat}. Tamaño máximo: {mediaConfig.digital.maxSizeMB}{' '}
                  MB.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ================================== */}
        {/* INFORMACIÓN ACADÉMICA */}
        {/* ================================== */}

        <section id="publicacion-academica" className={sectionClassName}>
          <SectionTitle icon={BookOpen} title="Información académica" description="Datos opcionales que ayudan a los estudiantes a encontrar tu publicación."/>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2"><span className="text-sm font-medium">Facultad (opcional)</span><input value={facultyName} onChange={e=>setFacultyName(e.target.value)} maxLength={120} placeholder="Ej. Facultad de Ingeniería" className={inputClassName}/></label>
            <label className="block space-y-2"><span className="text-sm font-medium">Carrera (opcional)</span><input value={programName} onChange={e=>setProgramName(e.target.value)} maxLength={120} placeholder="Ej. Ingeniería de Sistemas" className={inputClassName}/></label>
            <label className="block space-y-2 sm:col-span-2"><span className="text-sm font-medium">Asignatura (opcional)</span><input value={subjectName} onChange={e=>setSubjectName(e.target.value)} maxLength={150} placeholder="Ej. Cálculo diferencial" className={inputClassName}/></label>
          </div>
          <label className="block space-y-2">
            <span className="text-sm font-medium">Temas relacionados</span>

            <input
              type="text"
              value={topics}
              onChange={(event) => setTopics(event.target.value)}
              maxLength={1500}
              placeholder="Límites, derivadas, integrales"
              className={inputClassName}
            />

            <span className="block text-xs text-muted">
              Separa los temas mediante comas. {topicList.length}/15 temas · máximo 100 caracteres por tema.
            </span>
          </label>

          {!!topicList.length&&<div className="flex flex-wrap gap-2" aria-label="Temas relacionados">{topicList.slice(0,15).map((topic,index)=><span key={index} className="max-w-full wrap-anywhere rounded-lg bg-accent px-3 py-1 text-xs font-medium">{topic}</span>)}</div>}
          <label className="block space-y-2">
            <span className="text-sm font-medium">Semestre recomendado</span>

            <select
              value={semester}
              onChange={(event) => setSemester(event.target.value)}
              className={inputClassName}
            >
              <option value="">Sin especificar</option>

              {Array.from({ length: 12 }, (_, index) => index + 1).map((value) => (
                <option key={value} value={value}>
                  Semestre {value}
                </option>
              ))}
            </select>
          </label>
        </section>

        {/* ================================== */}
        {/* INFORMACIÓN SOBRE ARCHIVOS */}
        {/* ================================== */}

        <section id="publicacion-archivos" className={sectionClassName}>
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent">
              <FolderOpen className="size-6 text-accent-foreground" aria-hidden="true" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Fotografías y archivos</h2>

              <p className="mt-1 text-sm text-muted">
                {isEditing
                  ? 'Administra los archivos asociados a esta publicación desde tu cuenta.'
                  : 'Después de guardar la información, podrás cargar los archivos de tu publicación.'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-lg border border-border bg-background p-4">
              <ImagePlus className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden="true" />

              <div>
                <p className="text-sm font-semibold">Fotografías del producto</p>

                <p className="mt-1 text-sm text-muted">
                  Hasta {mediaConfig.images.maxFiles} fotografías en formato JPG, JPEG, PNG o WebP.
                </p>

                <p className="mt-1 text-sm text-muted">
                  Máximo {mediaConfig.images.maxSizeMB} MB por fotografía.
                </p>

                <p className="mt-1 text-xs text-muted">
                  Las imágenes se optimizarán automáticamente.
                </p>
              </div>
            </div>

            {type === 'digital' && (
              <div className="flex items-start gap-3 rounded-lg border border-border bg-background p-4">
                <FileText className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden="true" />

                <div>
                  <p className="text-sm font-semibold">Recurso digital</p>

                  <p className="mt-1 text-sm text-muted">Un archivo en formato {fileFormat}.</p>

                  <p className="mt-1 text-sm text-muted">
                    Tamaño máximo: {mediaConfig.digital.maxSizeMB} MB.
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    El archivo se almacenará de forma privada, conservando su contenido original.
                  </p>
                </div>
              </div>
            )}
          </div>

          {!isEditing && (
            <div className="rounded-lg bg-accent p-4 text-sm text-accent-foreground">
              {type === 'physical'
                ? 'Al continuar, el producto quedará disponible y podrás agregar sus fotografías.'
                : 'Al continuar, se creará un borrador. El recurso estará disponible para comprar después de cargar correctamente su archivo digital.'}
            </div>
          )}
        </section>
      </fieldset>

      {/* ================================== */}
      {/* MENSAJES DE ERROR */}
      {/* ================================== */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-error-background p-4 text-sm text-error-foreground"
        >
          <AlertCircle className="size-5 shrink-0" aria-hidden="true" />

          {error}
        </div>
      )}

      {/* ================================== */}
      {/* ACCIONES DEL FORMULARIO */}
      {/* ================================== */}

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:flex-row">
        {isEditing && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={loading}
            onClick={() => router.push('/mi-cuenta/publicaciones')}
            className="sm:w-1/3"
          >
            Cancelar
          </Button>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={loading || categories.length === 0 || (isEditing && !initialData)}
          className="w-full"
        >
          {loading ? (
            <>
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />

              {isEditing ? 'Guardando cambios...' : 'Guardando publicación...'}
            </>
          ) : isEditing ? (
            'Guardar cambios'
          ) : (
            <>
              Guardar y continuar
              <ArrowRight className="size-5" aria-hidden="true" />
            </>
          )}
        </Button>
      </div>

      {!isEditing && (
        <p className="text-center text-xs text-muted">
          En el siguiente paso podrás administrar las fotografías y archivos de tu publicación.
        </p>
      )}
      </div>
    </form>
  );
}

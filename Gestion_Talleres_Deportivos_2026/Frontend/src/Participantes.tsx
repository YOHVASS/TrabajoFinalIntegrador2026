import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
    Search,
    UserPlus,
    Users,
    Eye,
    ChevronDown,
    Filter,
    Download,
    X,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { api } from "./services/api";
import type { Participante, PaginaResponse, Sexo } from "./types";

const altaVacia = {
    dni: "",
    nombre: "",
    apellido: "",
    fechaNacimiento: "",
    sexo: "" as "" | Sexo,
    facultad: "",
    email: "",
    telefono: "",
};

type Situacion = "CUMPLE" | "FALTA" | "VENCIDO";

type HabilitacionResponse = {
    idParticipante: number;
    estadoHabilitacion: string;
    documentacionCompleta: boolean;
    documentos: {
        idTipoDocumento: number;
        nombre: string;
        situacion: Situacion;
        fechaVencimiento: string | null;
    }[];
    seguro: Situacion;
    seguroVigenciaHasta: string | null;
    aptoMedico: Situacion;
    aptoMedicoVencimiento: string | null;
    motivos: string[];
};

type InscripcionParticipante = {
    estado: string;
    taller: string;
};

async function consultarTalleres(id: number): Promise<[number, string]> {
    try {
        const inscripciones = await api<InscripcionParticipante[]>(
            `/participantes/${id}/inscripciones`
        );

        const talleresActivos = inscripciones
            .filter((inscripcion) => inscripcion.estado === "ACTIVA")
            .map((inscripcion) => inscripcion.taller);

        return [id, talleresActivos.join(", ") || "Sin inscripción activa"];
    } catch {
        return [id, "Consulta no disponible"];
    }
}

function Participantes() {
    const [participantes, setParticipantes] = useState<Participante[]>([]);
    const [talleres, setTalleres] = useState<Record<number, string>>({});
    const [busqueda, setBusqueda] = useState("");
    const [filtro, setFiltro] = useState("TODOS");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [participanteSeleccionado, setParticipanteSeleccionado] =
        useState<Participante | null>(null);
    const [habilitacion, setHabilitacion] = useState<HabilitacionResponse | null>(null);
    const [cargandoHabilitacion, setCargandoHabilitacion] = useState(false);
    const [errorHabilitacion, setErrorHabilitacion] = useState("");
    const [mostrarAlta, setMostrarAlta] = useState(false);
    const [alta, setAlta] = useState(altaVacia);
    const [guardandoAlta, setGuardandoAlta] = useState(false);
    const [errorAlta, setErrorAlta] = useState("");
    const [avisoAlta, setAvisoAlta] = useState("");

    const abrirFicha = (persona: Participante) => {
        setHabilitacion(null);
        setErrorHabilitacion("");
        setCargandoHabilitacion(true);
        setParticipanteSeleccionado(persona);
    };

    const cargarParticipantes = useCallback(async () => {
        try {
            const respuesta = await api<PaginaResponse<Participante>>(
                "/participantes"
            );
            setParticipantes(respuesta.contenido);
            setError("");
            const resultados = await Promise.all(
                respuesta.contenido.map((persona) => consultarTalleres(persona.id))
            );
            setTalleres(Object.fromEntries(resultados));
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudieron cargar los participantes."
            );
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        if (!participanteSeleccionado) return;
        let vigente = true;
        api<HabilitacionResponse>(`/participantes/${participanteSeleccionado.id}/habilitacion`)
            .then((respuesta) => {
                if (vigente) setHabilitacion(respuesta);
            })
            .catch((err) => {
                if (vigente) setErrorHabilitacion(err instanceof Error
                    ? err.message : "No se pudieron consultar los requisitos.");
            })
            .finally(() => {
                if (vigente) setCargandoHabilitacion(false);
            });
        return () => { vigente = false; };
    }, [participanteSeleccionado]);

    useEffect(() => {
        void cargarParticipantes();
    }, [cargarParticipantes]);

    async function crearParticipante(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErrorAlta("");
        setAvisoAlta("");
        if (!alta.sexo) {
            setErrorAlta("Seleccioná el sexo.");
            return;
        }
        setGuardandoAlta(true);
        try {
            await api<Participante>("/participantes", {
                method: "POST",
                body: JSON.stringify({
                    dni: alta.dni.trim(),
                    nombre: alta.nombre.trim(),
                    apellido: alta.apellido.trim(),
                    fechaNacimiento: alta.fechaNacimiento,
                    sexo: alta.sexo,
                    facultad: alta.facultad.trim() || null,
                    email: alta.email.trim(),
                    telefono: alta.telefono.trim() || null,
                    fotoUrl: null,
                }),
            });
            setAlta(altaVacia);
            setMostrarAlta(false);
            setAvisoAlta(
                "Participante creado. Queda pendiente de habilitación y sin QR hasta aprobar una inscripción."
            );
            await cargarParticipantes();
        } catch (err) {
            setErrorAlta(
                err instanceof Error
                    ? err.message
                    : "No se pudo crear el participante."
            );
        } finally {
            setGuardandoAlta(false);
        }
    }

    const filtrados = participantes.filter((persona) => {
        const nombreCompleto = `${persona.nombre} ${persona.apellido}`;
        const coincideBusqueda =
            nombreCompleto.toLowerCase().includes(busqueda.toLowerCase()) ||
            persona.dni.includes(busqueda) ||
            String(persona.id).includes(busqueda);
        const coincideEstado =
            filtro === "TODOS" || persona.estadoHabilitacion === filtro;
        return coincideBusqueda && coincideEstado;
    });

    const totalHabilitados = participantes.filter(
        (persona) => persona.estadoHabilitacion === "HABILITADO"
    ).length;

    const exportarCSV = () => {
        const encabezados = [
            "ID", "Nombre", "Apellido", "DNI", "Facultad",
            "Email", "Telefono", "Estado",
        ];

        const filas = filtrados.map((p) => [
            p.id, p.nombre, p.apellido, p.dni, p.facultad,
            p.email, p.telefono, p.estadoHabilitacion,
        ]);

        const contenido = [encabezados, ...filas]
            .map((fila) =>
                fila
                    .map((valor) => `"${String(valor ?? "").replace(/"/g, '""')}"`)
                    .join(";")
            )
            .join("\n");

        const archivo = new Blob(["\uFEFF" + contenido], {
            type: "text/csv;charset=utf-8;",
        });
        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = "participantes.csv";
        enlace.click();
        URL.revokeObjectURL(url);
    };

    const formatoFecha = (fecha: string) => {
        if (!fecha) return "No informada";
        const [anio, mes, dia] = fecha.substring(0, 10).split("-");
        if (!anio || !mes || !dia) return "No informada";
        return `${dia}/${mes}/${anio}`;
    };

    const descargarQR = () => {
        const canvas = document.querySelector<HTMLCanvasElement>(
            "#qr-participante canvas"
        );
        if (!canvas) {
            alert("No se pudo generar el código QR.");
            return;
        }
        const enlace = document.createElement("a");
        enlace.href = canvas.toDataURL("image/png");
        enlace.download = `credencial-qr-${participanteSeleccionado?.dni || "participante"}.png`;
        enlace.click();
    };

    const textoEstado = (estado: string) =>
        estado === "HABILITADO"
            ? "Habilitado"
            : estado === "PENDIENTE"
                ? "Pendiente"
                : "No habilitado";

    const claseEstado = (estado: string) =>
        estado === "HABILITADO"
            ? "status-enabled"
            : estado === "PENDIENTE"
                ? "status-pending"
                : "status-disabled";

    const renderRequisito = (clave: string, nombre: string, situacion: Situacion, vencimiento: string | null) => (
        <div key={clave} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", padding: "12px 0", borderBottom: "1px solid #e5e7eb" }}>
            <div>
                <strong>{nombre}</strong>
                {vencimiento && <small style={{ display: "block" }}>Vencimiento: {formatoFecha(vencimiento)}</small>}
            </div>
            <span className={`participant-status ${situacion === "CUMPLE" ? "status-enabled" : situacion === "FALTA" ? "status-pending" : "status-disabled"}`}>
                {situacion === "CUMPLE" ? "Vigente" : situacion === "FALTA" ? "Faltante" : "Vencido"}
            </span>
        </div>
    );

    return (
        <div className="module-page">
            <div className="module-heading">
                <div>
                    <div className="module-eyebrow">GESTIÓN DE PERSONAS</div>
                    <h1>Participantes</h1>
                    <p>
                        Consultá y gestioná las personas registradas en los talleres
                        deportivos.
                    </p>
                </div>
                <button
                    className="primary-button"
                    type="button"
                    onClick={() => {
                        setErrorAlta("");
                        setMostrarAlta(true);
                    }}
                >
                    <UserPlus size={18} />
                    Nuevo participante
                </button>
            </div>

            {avisoAlta && (
                <p
                    role="status"
                    style={{
                        marginBottom: "1rem",
                        padding: "0.85rem 1rem",
                        borderRadius: "12px",
                        background: "#ecfdf5",
                        border: "1px solid #a7f3d0",
                        color: "#065f46",
                        fontWeight: 600,
                    }}
                >
                    {avisoAlta}
                </p>
            )}

            <div className="participant-summary">
                <div className="participant-summary-icon">
                    <Users size={23} />
                </div>
                <div>
                    <span>Participantes registrados</span>
                    <strong>{participantes.length.toLocaleString("es-AR")}</strong>
                </div>
            </div>

            <section className="participants-card">
                <div className="participants-toolbar">
                    <div>
                        <h2>Listado de participantes</h2>
                        <p>Consultá la información y el estado de habilitación.</p>
                    </div>
                    <button
                        className="secondary-button"
                        type="button"
                        onClick={exportarCSV}
                    >
                        <Download size={16} />
                        Exportar
                    </button>
                </div>

                <div className="participants-filters">
                    <label className="participants-search">
                        <Search size={18} />
                        <input
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            placeholder="Buscar por nombre, DNI o ID..."
                        />
                    </label>

                    <label className="filter-select">
                        <Filter size={16} />
                        <select
                            value={filtro}
                            onChange={(e) => setFiltro(e.target.value)}
                        >
                            <option value="TODOS">Todos los estados</option>
                            <option value="HABILITADO">Habilitados</option>
                            <option value="NO_HABILITADO">No habilitados</option>
                            <option value="PENDIENTE">Pendientes</option>
                        </select>
                        <ChevronDown size={15} />
                    </label>
                </div>

                <div className="participants-table-wrapper">
                    <table className="participants-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>PARTICIPANTE</th>
                                <th>DNI</th>
                                <th>FACULTAD</th>
                                <th>TALLERES CON INSCRIPCIÓN ACTIVA</th>
                                <th>HABILITACIÓN</th>
                                <th>ACCIÓN</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cargando ? (
                                <tr>
                                    <td colSpan={7} className="empty-results">
                                        Cargando participantes...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={7} className="empty-results">
                                        {error}
                                    </td>
                                </tr>
                            ) : filtrados.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="empty-results">
                                        No se encontraron participantes.
                                    </td>
                                </tr>
                            ) : (
                                filtrados.map((persona) => (
                                    <tr key={persona.id}>
                                        <td>{persona.id}</td>
                                        <td>
                                            <div className="participant-name">
                                                <div className="participant-avatar">
                                                    {persona.nombre[0]}
                                                    {persona.apellido[0]}
                                                </div>
                                                <strong>
                                                    {persona.nombre} {persona.apellido}
                                                </strong>
                                            </div>
                                        </td>
                                        <td>{persona.dni}</td>
                                        <td>{persona.facultad || "Sin facultad"}</td>
                                        <td>{talleres[persona.id] ?? "Consultando…"}</td>
                                        <td>
                                            <span
                                                className={`participant-status ${claseEstado(persona.estadoHabilitacion)}`}
                                            >
                                                {textoEstado(persona.estadoHabilitacion)}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="view-button"
                                                title="Ver participante"
                                                type="button"
                                                onClick={() => abrirFicha(persona)}
                                            >
                                                <Eye size={17} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="participants-footer">
                    Mostrando {filtrados.length} de {participantes.length} participantes
                    registrados · {totalHabilitados} habilitados
                </div>
            </section>

            {mostrarAlta && (
                <div
                    className="participant-modal-overlay"
                    onClick={() => !guardandoAlta && setMostrarAlta(false)}
                >
                    <div
                        className="participant-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="participant-modal-header">
                            <div>
                                <span className="module-eyebrow">ALTA MANUAL</span>
                                <h2>Nuevo participante</h2>
                                <p>
                                    Quedará pendiente. El QR se genera al aprobar
                                    la primera inscripción.
                                </p>
                            </div>
                            <button
                                type="button"
                                className="participant-modal-close"
                                onClick={() => setMostrarAlta(false)}
                                title="Cerrar"
                                disabled={guardandoAlta}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={crearParticipante}>
                            <div className="participant-modal-body">
                                <div className="participant-alta-form">
                                <label>
                                    DNI *
                                    <input
                                        value={alta.dni}
                                        onChange={(e) => setAlta({ ...alta, dni: e.target.value })}
                                        inputMode="numeric"
                                        pattern="[0-9]{7,15}"
                                        maxLength={15}
                                        required
                                    />
                                </label>
                                <div className="participant-alta-row">
                                    <label>
                                        Nombre *
                                        <input
                                            value={alta.nombre}
                                            onChange={(e) => setAlta({ ...alta, nombre: e.target.value })}
                                            maxLength={100}
                                            required
                                        />
                                    </label>
                                    <label>
                                        Apellido *
                                        <input
                                            value={alta.apellido}
                                            onChange={(e) => setAlta({ ...alta, apellido: e.target.value })}
                                            maxLength={100}
                                            required
                                        />
                                    </label>
                                </div>
                                <div className="participant-alta-row">
                                    <label>
                                        Fecha de nacimiento *
                                        <input
                                            type="date"
                                            value={alta.fechaNacimiento}
                                            onChange={(e) => setAlta({ ...alta, fechaNacimiento: e.target.value })}
                                            required
                                        />
                                    </label>
                                    <label>
                                        Sexo *
                                        <select
                                            value={alta.sexo}
                                            onChange={(e) =>
                                                setAlta({
                                                    ...alta,
                                                    sexo: e.target.value as "" | Sexo,
                                                })
                                            }
                                            required
                                        >
                                            <option value="">Seleccioná</option>
                                            <option value="FEMENINO">Femenino</option>
                                            <option value="MASCULINO">Masculino</option>
                                            <option value="X">Otro / No especificar</option>
                                        </select>
                                    </label>
                                </div>
                                <label>
                                    Facultad
                                    <input
                                        value={alta.facultad}
                                        onChange={(e) => setAlta({ ...alta, facultad: e.target.value })}
                                        maxLength={100}
                                    />
                                </label>
                                <label>
                                    Email *
                                    <input
                                        type="email"
                                        value={alta.email}
                                        onChange={(e) => setAlta({ ...alta, email: e.target.value })}
                                        maxLength={150}
                                        required
                                    />
                                </label>
                                <label>
                                    Teléfono
                                    <input
                                        value={alta.telefono}
                                        onChange={(e) => setAlta({ ...alta, telefono: e.target.value })}
                                        maxLength={30}
                                    />
                                </label>
                                {errorAlta && (
                                    <p role="alert" style={{ color: "#dc2626", margin: 0 }}>
                                        {errorAlta}
                                    </p>
                                )}
                                </div>
                            </div>
                            <div className="participant-modal-footer" style={{ gap: "0.75rem" }}>
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => setMostrarAlta(false)}
                                    disabled={guardandoAlta}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={guardandoAlta}
                                >
                                    {guardandoAlta ? "Guardando..." : "Crear participante"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {participanteSeleccionado && (
                <div
                    className="participant-modal-overlay"
                    onClick={() => setParticipanteSeleccionado(null)}
                >
                    <div
                        className="participant-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="participant-modal-header">
                            <div>
                                <span className="module-eyebrow">
                                    FICHA DEL PARTICIPANTE
                                </span>
                                <h2>
                                    {participanteSeleccionado.nombre}{" "}
                                    {participanteSeleccionado.apellido}
                                </h2>
                                <p>ID interno: {participanteSeleccionado.id}</p>
                            </div>
                            <button
                                type="button"
                                className="participant-modal-close"
                                onClick={() => setParticipanteSeleccionado(null)}
                                title="Cerrar"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="participant-modal-body">
                            <div className="participant-detail">
                                <span>DNI</span>
                                <strong>{participanteSeleccionado.dni}</strong>
                            </div>
                            <div className="participant-detail">
                                <span>Facultad</span>
                                <strong>
                                    {participanteSeleccionado.facultad || "Sin facultad"}
                                </strong>
                            </div>
                            <div className="participant-detail">
                                <span>Fecha de nacimiento</span>
                                <strong>
                                    {formatoFecha(participanteSeleccionado.fechaNacimiento)}
                                </strong>
                            </div>
                            <div className="participant-detail">
                                <span>Sexo</span>
                                <strong>{participanteSeleccionado.sexo}</strong>
                            </div>
                            <div className="participant-detail">
                                <span>Correo electrónico</span>
                                <strong>
                                    {participanteSeleccionado.email || "No informado"}
                                </strong>
                            </div>
                            <div className="participant-detail">
                                <span>Teléfono</span>
                                <strong>
                                    {participanteSeleccionado.telefono || "No informado"}
                                </strong>
                            </div>
                            <div className="participant-detail">
                                <span>Fecha de alta</span>
                                <strong>
                                    {formatoFecha(participanteSeleccionado.fechaAlta)}
                                </strong>
                            </div>
                            <div className="participant-detail">
                                <span>Estado de habilitación</span>
                                <strong
                                    className={`participant-status ${claseEstado(habilitacion?.estadoHabilitacion ?? participanteSeleccionado.estadoHabilitacion)}`}
                                >
                                    {textoEstado(habilitacion?.estadoHabilitacion ?? participanteSeleccionado.estadoHabilitacion)}
                                </strong>
                            </div>

                            <div className="participant-detail participant-detail-full">
                                <h3 style={{ marginBottom: "12px" }}>Requisitos de habilitación</h3>
                                {cargandoHabilitacion ? (
                                    <p>Consultando requisitos...</p>
                                ) : errorHabilitacion ? (
                                    <p role="alert" style={{ color: "#dc2626" }}>{errorHabilitacion}</p>
                                ) : habilitacion && habilitacion.idParticipante === participanteSeleccionado.id ? (
                                    <>
                                        <p>Documentación obligatoria: {habilitacion.documentacionCompleta ? "Completa" : "Incompleta"}</p>
                                        {habilitacion.documentos.map((doc) => renderRequisito(`doc-${doc.idTipoDocumento}`, doc.nombre, doc.situacion, doc.fechaVencimiento))}
                                        {renderRequisito("seguro", "Seguro anual", habilitacion.seguro, habilitacion.seguroVigenciaHasta)}
                                        {renderRequisito("apto", "Apto médico", habilitacion.aptoMedico, habilitacion.aptoMedicoVencimiento)}
                                        <p style={{ marginTop: "12px" }}>
                                            {habilitacion.documentos.filter((doc) => doc.situacion === "CUMPLE").length + Number(habilitacion.seguro === "CUMPLE") + Number(habilitacion.aptoMedico === "CUMPLE")} de {habilitacion.documentos.length + 2} requisitos cumplidos
                                        </p>
                                        {habilitacion.motivos.length > 0 ? (
                                            <div style={{ marginTop: "16px", padding: "14px", background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: "8px", color: "#9a3412" }}>
                                                <strong>Requisitos pendientes o vencidos</strong>
                                                <ul style={{ paddingLeft: "20px", marginTop: "8px" }}>
                                                    {habilitacion.motivos.map((motivo, indice) => <li key={indice}>{motivo}</li>)}
                                                </ul>
                                            </div>
                                        ) : habilitacion.estadoHabilitacion === "HABILITADO" ? (
                                            <p style={{ color: "#15803d", marginTop: "16px", fontWeight: 600 }}>Todos los requisitos están cumplidos.</p>
                                        ) : null}
                                    </>
                                ) : <p>No se dispone del detalle de habilitación.</p>}
                            </div>

                            <div className="participant-detail participant-detail-full participant-qr-card">
                                <span>Credencial QR</span>
                                {participanteSeleccionado.qrCode ? (
                                    <>
                                        <div id="qr-participante" className="participant-qr-image">
                                            <QRCodeCanvas
                                                value={participanteSeleccionado.qrCode}
                                                size={220}
                                                level="H"
                                                includeMargin={true}
                                            />
                                        </div>
                                        <small>
                                            Código personal de {participanteSeleccionado.nombre}{" "}
                                            {participanteSeleccionado.apellido}
                                        </small>
                                        <button
                                            type="button"
                                            className="secondary-button"
                                            onClick={descargarQR}
                                        >
                                            <Download size={16} />
                                            Descargar credencial QR
                                        </button>
                                    </>
                                ) : (
                                    <strong>
                                        Todavía no tiene un código QR asignado.
                                    </strong>
                                )}
                            </div>
                        </div>

                        <div className="participant-modal-footer">
                            <button
                                type="button"
                                className="primary-button"
                                onClick={() => setParticipanteSeleccionado(null)}
                            >
                                Cerrar ficha
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Participantes;

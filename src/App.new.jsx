/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from 'react';

const App = () => {
  // Estados principales
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [clientes, setClientes] = useState([]);
  
  // Estados de búsqueda
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  
  // Estados de pago
  const [metodoPago, setMetodoPago] = useState(null);
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  
  // Estados de modal
  const [showModal, setShowModal] = useState(false);
  const [buscarClienteModal, setBuscarClienteModal] = useState('');
  const [nuevoClienteNombre, setNuevoClienteNombre] = useState('');
  
  // Estados de edición de cantidad
  const [productoEditando, setProductoEditando] = useState(null);
  const [cantidadTemporal, setCantidadTemporal] = useState('');
  
  // Estado de notificación
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  
  const searchInputRef = useRef(null);
  const cantidadInputRef = useRef(null);

  // Cargar datos iniciales
  useEffect(() => {
    const productosGuardados = localStorage.getItem('productos');
    const clientesGuardados = localStorage.getItem('clientes');
    
    if (productosGuardados) {
      setProductos(JSON.parse(productosGuardados));
    } else {
      const productosEjemplo = [
        { id: 1, codigo: '7790001001001', nombre: 'Coca Cola 500ml', precio: 500, marca: 'Coca Cola', descuento: 0, cantDesc: 0 },
        { id: 2, codigo: '7790002002002', nombre: 'Alfajor Havanna', precio: 350, marca: 'Havanna', descuento: 10, cantDesc: 6 },
        { id: 3, codigo: '7790003003003', nombre: 'Agua Mineral 1.5L', precio: 200, marca: 'Villavicencio', descuento: 0, cantDesc: 0 },
        { id: 4, codigo: '7790004004004', nombre: 'Papas Fritas 150g', precio: 450, marca: 'Lays', descuento: 15, cantDesc: 4 },
        { id: 5, codigo: '7790005005005', nombre: 'Chocolate Milka 100g', precio: 800, marca: 'Milka', descuento: 0, cantDesc: 0 },
      ];
      setProductos(productosEjemplo);
      localStorage.setItem('productos', JSON.stringify(productosEjemplo));
    }
    
    if (clientesGuardados) {
      setClientes(JSON.parse(clientesGuardados));
    } else {
      const clientesEjemplo = [
        { id: 1, nombre: 'Juan Pérez', saldo: 0 },
        { id: 2, nombre: 'María García', saldo: 1500 },
        { id: 3, nombre: 'Carlos López', saldo: 500 },
      ];
      setClientes(clientesEjemplo);
      localStorage.setItem('clientes', JSON.stringify(clientesEjemplo));
    }
  }, []);

  // Focus en input de búsqueda al cargar
  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  // Focus en input de cantidad cuando se edita
  useEffect(() => {
    if (productoEditando && cantidadInputRef.current) {
      cantidadInputRef.current.focus();
      cantidadInputRef.current.select();
    }
  }, [productoEditando]);

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  const manejarBusquedaOAgregar = () => {
    const query = searchQuery.trim();
    
    if (!query) {
      showNotification('Ingrese un código de barras o nombre del producto', 'warning');
      return;
    }

    // Buscar por código exacto
    const productoPorCodigo = productos.find(p => p.codigo === query);
    
    if (productoPorCodigo) {
      agregarProductoAVenta(productoPorCodigo);
      setSearchQuery('');
      cerrarResultadosBusqueda();
      return;
    }

    // Buscar por nombre
    realizarBusquedaPorNombre(query);
  };

  const realizarBusquedaPorNombre = (nombreParcial) => {
    const resultados = productos.filter(p => 
      p.nombre.toLowerCase().includes(nombreParcial.toLowerCase())
    );

    if (resultados.length === 0) {
      showNotification(`No se encontraron productos con '${nombreParcial}'`, 'warning');
      cerrarResultadosBusqueda();
      return;
    }

    setSearchResults(resultados);
    setShowResults(true);
  };

  const cerrarResultadosBusqueda = () => {
    setShowResults(false);
    setSearchResults([]);
  };

  const agregarProductoAVenta = (productoObj) => {
    const encontrado = carrito.find(item => item.id === productoObj.id);
    
    if (encontrado) {
      setCarrito(carrito.map(item => 
        item.id === productoObj.id 
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      const nuevoItem = {
        id: productoObj.id,
        nombre: productoObj.nombre,
        precioBase: productoObj.precio,
        porcentajeDescuento: productoObj.descuento || 0,
        cantidadMinimaDescuento: productoObj.cantDesc || 0,
        cantidad: 1,
      };
      setCarrito([...carrito, nuevoItem]);
    }
    
    showNotification(`${productoObj.nombre} agregado`, 'success');
  };

  const editarCantidadProducto = (id, nuevaCantidad) => {
    if (nuevaCantidad <= 0) {
      eliminarProductoSeleccionado(id);
      return;
    }
    
    setCarrito(carrito.map(item => 
      item.id === id ? { ...item, cantidad: nuevaCantidad } : item
    ));
  };

  const iniciarEdicionCantidad = (item) => {
    setProductoEditando(item.id);
    setCantidadTemporal(item.cantidad.toString());
  };

  const confirmarEdicionCantidad = (id) => {
    const nuevaCantidad = parseInt(cantidadTemporal);
    if (!isNaN(nuevaCantidad) && nuevaCantidad > 0) {
      editarCantidadProducto(id, nuevaCantidad);
    }
    setProductoEditando(null);
    setCantidadTemporal('');
  };

  const cancelarEdicionCantidad = () => {
    setProductoEditando(null);
    setCantidadTemporal('');
  };

  const eliminarProductoSeleccionado = (id) => {
    setCarrito(carrito.filter(item => item.id !== id));
    showNotification('Producto eliminado', 'warning');
  };

  const calcularTotal = () => {
    return carrito.reduce((total, item) => {
      let precioUnitario = item.precioBase;
      if (item.porcentajeDescuento > 0 && item.cantidadMinimaDescuento > 0 && item.cantidad >= item.cantidadMinimaDescuento) {
        precioUnitario = item.precioBase * (1 - item.porcentajeDescuento / 100);
      }
      return total + (precioUnitario * item.cantidad);
    }, 0);
  };

  const cancelarVenta = () => {
    if (carrito.length > 0 && window.confirm('¿Cancelar la venta actual?')) {
      resetVentaState();
      showNotification('Venta cancelada', 'warning');
    }
  };

  const resetVentaState = () => {
    setCarrito([]);
    setMetodoPago(null);
    setClienteSeleccionado(null);
    setSearchQuery('');
    cerrarResultadosBusqueda();
  };

  const seleccionarMetodoPago = (metodo) => {
    setMetodoPago(metodo);
    if (metodo !== 'Fiado') {
      setClienteSeleccionado(null);
    }
    showNotification(`Método de pago: ${metodo}`, 'success');
  };

  const abrirModalCliente = () => {
    if (carrito.length === 0) {
      showNotification('Agregue productos antes de seleccionar Fiado', 'warning');
      return;
    }
    setMetodoPago('Fiado');
    setShowModal(true);
  };

  const cerrarModalCliente = () => {
    setShowModal(false);
    setBuscarClienteModal('');
    setNuevoClienteNombre('');
  };

  const clientesFiltrados = clientes.filter(c =>
    buscarClienteModal === '' || c.nombre.toLowerCase().includes(buscarClienteModal.toLowerCase())
  );

  const crearCliente = () => {
    const nombre = nuevoClienteNombre.trim();
    
    if (!nombre) {
      showNotification('Ingrese un nombre para el nuevo cliente', 'warning');
      return;
    }

    if (clientes.find(c => c.nombre.toLowerCase() === nombre.toLowerCase())) {
      showNotification('El cliente ya existe', 'error');
      return;
    }

    const nuevoCliente = {
      id: clientes.length + 1,
      nombre,
      saldo: 0
    };

    const nuevosClientes = [...clientes, nuevoCliente];
    setClientes(nuevosClientes);
    localStorage.setItem('clientes', JSON.stringify(nuevosClientes));
    
    setNuevoClienteNombre('');
    showNotification('Cliente creado exitosamente', 'success');
  };

  const confirmarClienteFiado = (cliente) => {
    setClienteSeleccionado(cliente);
    cerrarModalCliente();
    showNotification(`Fiado para: ${cliente.nombre}`, 'success');
  };

  const confirmarVenta = () => {
    if (carrito.length === 0) {
      showNotification('No hay productos para vender', 'warning');
      return;
    }

    if (!metodoPago) {
      showNotification('Seleccione un método de pago', 'warning');
      return;
    }

    if (metodoPago === 'Fiado' && !clienteSeleccionado) {
      showNotification('Seleccione un cliente para venta fiada', 'warning');
      return;
    }

    const totalFinal = calcularTotal();
    
    // Generar recibo
    let recibo = '═══════════════════════════════\n';
    recibo += '       RECIBO DE VENTA\n';
    recibo += '═══════════════════════════════\n\n';
    recibo += `Fecha: ${new Date().toLocaleString()}\n`;
    recibo += `Método de Pago: ${metodoPago}`;
    if (clienteSeleccionado) {
      recibo += ` (${clienteSeleccionado.nombre})`;
    }
    recibo += '\n\n';
    recibo += '───────────────────────────────\n';
    
    carrito.forEach(item => {
      let precioUnitario = item.precioBase;
      if (item.porcentajeDescuento > 0 && item.cantidadMinimaDescuento > 0 && item.cantidad >= item.cantidadMinimaDescuento) {
        precioUnitario = item.precioBase * (1 - item.porcentajeDescuento / 100);
      }
      const subtotal = precioUnitario * item.cantidad;
      recibo += `${item.nombre}\n`;
      recibo += `  ${item.cantidad} x $${precioUnitario.toFixed(2)} = $${subtotal.toFixed(2)}\n`;
    });
    
    recibo += '───────────────────────────────\n';
    recibo += `TOTAL FINAL: $${totalFinal.toFixed(2)}\n`;
    recibo += '═══════════════════════════════\n';
    recibo += '\n  ¡Gracias por su compra!\n';
    recibo += '═══════════════════════════════';
    
    console.log(recibo);
    alert(recibo);

    // Actualizar saldo si es fiado
    if (metodoPago === 'Fiado' && clienteSeleccionado) {
      const clientesActualizados = clientes.map(c => {
        if (c.id === clienteSeleccionado.id) {
          return { ...c, saldo: c.saldo + totalFinal };
        }
        return c;
      });
      setClientes(clientesActualizados);
      localStorage.setItem('clientes', JSON.stringify(clientesActualizados));
    }

    resetVentaState();
    showNotification('✓ Venta registrada exitosamente', 'success');
  };

  return (
    <div style={{ minHeight: '100vh', width: '100vw', background: '#f8fafc', padding: '0.75rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; overflow: hidden; }
      `}</style>

      {notification.show && (
        <div style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          zIndex: 1000,
          padding: '0.75rem 1rem',
          borderRadius: '0.5rem',
          fontWeight: 600,
          backgroundColor: notification.type === 'success' ? '#10b981' : notification.type === 'warning' ? '#f59e0b' : '#ef4444',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}>
          {notification.message}
        </div>
      )}

      <div style={{ width: '100%', maxWidth: '1800px', margin: '0 auto', height: 'calc(100vh - 1.5rem)', display: 'flex', flexDirection: 'column' }}>
        {/* Header y búsqueda */}
        <div style={{ marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
              Punto de Venta
            </h1>
            <button
              onClick={cancelarVenta}
              style={{ 
                padding: '0.5rem 1rem', 
                background: '#fee2e2', 
                color: '#ef4444',
                border: 'none',
                borderRadius: '0.375rem',
                fontWeight: 600,
                cursor: 'pointer',
                marginLeft: 'auto'
              }}
            >
              Cancelar
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && manejarBusquedaOAgregar()}
              placeholder="Buscar por código o nombre..."
              style={{ 
                flex: 1,
                padding: '0.75rem',
                background: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '0.375rem',
                fontSize: '0.875rem'
              }}
            />
            <button
              onClick={manejarBusquedaOAgregar}
              style={{ 
                padding: '0.75rem 1.5rem',
                background: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Buscar
            </button>
          </div>
        </div>

        {/* Contenido principal */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 350px', gap: '0.75rem', height: 0, minHeight: 0 }}>
          {/* Carrito (izquierda) */}
          <div style={{ 
            background: 'white',
            borderRadius: '0.375rem',
            padding: '0.75rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            {carrito.length === 0 ? (
              <div style={{ padding: '1rem', color: '#94a3b8', fontSize: '0.875rem', textAlign: 'center' }}>
                Sin productos
              </div>
            ) : (
              carrito.map(item => {
                let precioUnitario = item.precioBase;
                const tieneDescuento = item.porcentajeDescuento > 0 && 
                  item.cantidadMinimaDescuento > 0 && 
                  item.cantidad >= item.cantidadMinimaDescuento;
                
                if (tieneDescuento) {
                  precioUnitario = item.precioBase * (1 - item.porcentajeDescuento / 100);
                }
                
                const subtotal = precioUnitario * item.cantidad;

                return (
                  <div key={item.id} style={{
                    padding: '0.75rem',
                    background: '#f8fafc',
                    borderRadius: '0.375rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1e293b' }}>
                        {item.nombre}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        ${precioUnitario.toFixed(2)} c/u
                      </div>
                    </div>

                    <div style={{ 
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      background: 'white',
                      padding: '0.25rem',
                      borderRadius: '0.25rem',
                      border: '1px solid #e2e8f0'
                    }}>
                      <button
                        onClick={() => editarCantidadProducto(item.id, item.cantidad - 1)}
                        style={{
                          width: '1.5rem',
                          height: '1.5rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#f1f5f9',
                          border: 'none',
                          borderRadius: '0.25rem',
                          cursor: 'pointer',
                          color: '#64748b'
                        }}
                      >
                        -
                      </button>
                      <span style={{ 
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: '#1e293b',
                        minWidth: '1.5rem',
                        textAlign: 'center'
                      }}>
                        {item.cantidad}
                      </span>
                      <button
                        onClick={() => editarCantidadProducto(item.id, item.cantidad + 1)}
                        style={{
                          width: '1.5rem',
                          height: '1.5rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#f1f5f9',
                          border: 'none',
                          borderRadius: '0.25rem',
                          cursor: 'pointer',
                          color: '#64748b'
                        }}
                      >
                        +
                      </button>
                    </div>

                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#3b82f6', minWidth: '5rem', textAlign: 'right' }}>
                      ${subtotal.toFixed(2)}
                    </div>

                    <button
                      onClick={() => eliminarProductoSeleccionado(item.id)}
                      style={{
                        width: '1.75rem',
                        height: '1.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: '#fee2e2',
                        border: 'none',
                        borderRadius: '0.25rem',
                        cursor: 'pointer',
                        color: '#ef4444'
                      }}
                    >
                      ×
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Panel derecho: Total y acciones */}
          <div style={{ 
            background: 'white',
            borderRadius: '0.375rem',
            padding: '0.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            {/* Total */}
            <div style={{ marginBottom: '0.5rem' }}>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>
                Total a Pagar
              </div>
              <div style={{ 
                fontSize: '2rem',
                fontWeight: 800,
                color: '#10b981'
              }}>
                ${calcularTotal().toFixed(2)}
              </div>
            </div>

            {/* Métodos de pago */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {['Efectivo', 'Tarjeta', 'Transferencia', 'Fiado'].map(metodo => (
                <button
                  key={metodo}
                  onClick={() => metodo === 'Fiado' ? abrirModalCliente() : seleccionarMetodoPago(metodo)}
                  style={{
                    padding: '0.75rem',
                    background: metodoPago === metodo ? '#eff6ff' : 'white',
                    border: `1px solid ${metodoPago === metodo ? '#3b82f6' : '#e2e8f0'}`,
                    borderRadius: '0.375rem',
                    color: metodoPago === metodo ? '#3b82f6' : '#64748b',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'center'
                  }}
                >
                  {metodo}
                </button>
              ))}
            </div>

            {clienteSeleccionado && (
              <div style={{
                padding: '0.5rem',
                background: '#fffbeb',
                borderRadius: '0.375rem',
                border: '1px solid #fde68a',
                fontSize: '0.75rem'
              }}>
                <span style={{ color: '#92400e' }}>Cliente: </span>
                <span style={{ color: '#78350f', fontWeight: 600 }}>{clienteSeleccionado.nombre}</span>
              </div>
            )}

            {/* Botón confirmar */}
            <button
              onClick={confirmarVenta}
              style={{
                marginTop: 'auto',
                padding: '0.75rem',
                background: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Confirmar Venta
            </button>
          </div>
        </div>
      </div>

      {/* Modal Clientes */}
      {showModal && (
        <div 
          style={{ 
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
          onClick={cerrarModalCliente}
        >
          <div 
            style={{ 
              background: 'white',
              width: '90%',
              maxWidth: '500px',
              borderRadius: '0.5rem',
              padding: '1rem'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem'
            }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
                Seleccionar Cliente
              </h3>
              <button
                onClick={cerrarModalCliente}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  fontSize: '1.25rem'
                }}
              >
                ×
              </button>
            </div>

            <input
              type="text"
              value={buscarClienteModal}
              onChange={e => setBuscarClienteModal(e.target.value)}
              placeholder="Buscar cliente..."
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #e2e8f0',
                borderRadius: '0.375rem',
                marginBottom: '1rem'
              }}
            />

            <div style={{
              maxHeight: '300px',
              overflowY: 'auto',
              marginBottom: '1rem'
            }}>
              {clientesFiltrados.map(cliente => (
                <button
                  key={cliente.id}
                  onClick={() => confirmarClienteFiado(cliente)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    textAlign: 'left',
                    background: 'none',
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.375rem',
                    marginBottom: '0.5rem',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{cliente.nombre}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Saldo: ${cliente.saldo.toFixed(2)}
                  </div>
                </button>
              ))}
            </div>

            <div style={{
              display: 'flex',
              gap: '0.5rem'
            }}>
              <input
                type="text"
                value={nuevoClienteNombre}
                onChange={e => setNuevoClienteNombre(e.target.value)}
                placeholder="Nombre del nuevo cliente"
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '0.375rem'
                }}
              />
              <button
                onClick={crearCliente}
                style={{
                  padding: '0.75rem 1rem',
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer'
                }}
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
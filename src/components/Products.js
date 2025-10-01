import { TableContainer, Table, TableHead, TableCell, TableRow, TableBody, Paper, Box, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";


export default function Products() {

    const [deleteId, setDeleteId] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(null);
    const [open, setOpen] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [newProduct, setNewProduct] = useState({
        id: '',
        name:'',
        description:'',
        brand:'',
        acquisitionDate:'',
        price:''
    });

    const [editProduct, setEditProduct] = useState({
        id: null,
        name:'',
        description:'',
        brand:'',
        acquisitionDate:'',
        price:''
    })


    const queryClient = useQueryClient();

    const handleChange = (e) => {
        setNewProduct({...newProduct, [e.target.name]: e.target.value});
    }

    const handleChangeEdit = (e) => {
        setEditProduct({...editProduct, [e.target.name]: e.target.value});
    }

    const handleConfirmOpen = (id) => {
        setDeleteId(id);
        setConfirmOpen(true)
    }

    const handleConfirmClose = (id) => {
        setDeleteId(null);
        setConfirmOpen(false);
    }

    const handleClose = () => {
        setOpen(false);
    }

    const handleOpen = () => {
        setOpen(true);
    }


    const handleCloseEdit = () => {
        setOpenEdit(false);
    }

    const handleOpenEdit = (product) => {
        setEditProduct(product);
        setOpenEdit(true);
    }
    
    
    const fetchProducts = async () => {
        const response = await axios.get("http://localhost:8080/products");
        return response.data;
    }

    const deleteMutation = useMutation({
        mutationFn: (id) => axios.delete(`http://localhost:8080/product/${id}`),
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['products']})
            handleConfirmClose();
        },
        onError: (error) => {
            console.log('Error occured deleting the product: ', error);
            alert('These was an error deleting the product! Please try again.');
        },
    });

    const addMutation = useMutation({
        mutationFn: (newProduct) => axios.post('http://localhost:8080/products', {
            name: newProduct.name,
            description: newProduct.description,
            brand: newProduct.brand,
            acquisitionDate: newProduct.acquisitionDate,
            price: parseFloat(newProduct.price)
        }),
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['products']})
            
            setNewProduct({
                name:'',
                description:'',
                brand:'',
                acquisitionDate:'',
                price:''
            });

            handleClose();
        },
        onError: (error) => {
            console.log(newProduct);
            console.log('Error occured addding the product: ', error);
        },
    });

    const editMutation = useMutation({
        mutationFn: (editProduct) => axios.put(`http://localhost:8080/product/${editProduct.id}`, {
            ...editProduct,
            price: parseFloat(editProduct.price)
        }),
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['products']})
            
            setEditProduct({
                id: null,
                name:'',
                description:'',
                brand:'',
                acquisitionDate:'',
                price:''
            });

            handleCloseEdit();
        },
        onError: (error) => {
            console.log(editProduct);
            console.log('Error occured edit the product: ', error);
            alert('There was an error updating the product! Please try again');
        },
    });

    const handleDelete = async (id) => {
        deleteMutation.mutate(id);
    }

    const handleAddProduct = async () => {
        addMutation.mutate(newProduct);
    }

    const handleProductEdit = () => {
        editMutation.mutate(editProduct);
    }



    const {
        data: products, isLoading, error 
    } = useQuery({
        queryKey:['products'],
        queryFn: fetchProducts,
    });

    if (isLoading) return <div>Loading...</div>
    if (error) return <div>Error: {error.message}</div>

    console.log(products);
    return (
        <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100vh"
        >
            <TableContainer component={Paper} width={{width:'70%'}}>
                <Box 
                    display="flex"
                    justifyContent="flex-start"
                >
                    <Button variant="contained" onClick={handleOpen}>Add New</Button>
                </Box>
                <Table sx={{ minWidth: 650 }} aria-label="simple table">
                    <TableHead>
                    <TableRow>
                        <TableCell>Id</TableCell>
                        <TableCell align="right">Name</TableCell>
                        <TableCell align="right">Description</TableCell>
                        <TableCell align="right">Brand</TableCell>
                        <TableCell align="right">Acquisition Date</TableCell>
                        <TableCell align="right">Price</TableCell>
                        <TableCell align="right">Actions</TableCell>
                    </TableRow>
                    </TableHead>
                    <TableBody>
                        {products !== null ? products.map((product, index) => (
                            <TableRow
                            key={product.id}
                            sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                            >
                                <TableCell align="right">{product.id}</TableCell>
                                <TableCell align="right">{product.name}</TableCell>
                                <TableCell align="right">{product.description}</TableCell>
                                <TableCell align="right">{product.brand}</TableCell>
                                <TableCell align="right">{product.acquisitionDate}</TableCell>
                                <TableCell align="right">{product.price}</TableCell>
                                <TableCell align='center'>
                                    <IconButton color='secondary' >
                                        <DeleteIcon onClick={() => handleConfirmOpen(product.id)}/>
                                    </IconButton>
                                     <IconButton color='secondary' >
                                        <EditIcon onClick={() => handleOpenEdit(product)}/>
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                            )
                        ): (<div>Loading...</div>)}
                    </TableBody>
                </Table>
            </TableContainer>
            <Dialog open={confirmOpen} onClose={handleConfirmClose}>
                <DialogTitle>Confirm Deletion</DialogTitle>
                <DialogContent>
                    Are you sure you want to delete this product?
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleConfirmClose} color="primary">
                        Cancel
                    </Button>
                    <Button
                        onClick={() => {
                            handleDelete(deleteId);
                        }}
                        color="secondary"
                        variant="contained"
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>


            <Dialog open={open} onClose={handleClose}>
                <DialogTitle>Add New Product</DialogTitle>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="name"
                        label="Product Name"
                        type="text"
                        fullWidth
                        value={newProduct.name}
                        onChange={handleChange}
                    />
                </DialogContent>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="description"
                        label="Description"
                        type="text"
                        fullWidth
                        value={newProduct.description}
                        onChange={handleChange}
                    />
                </DialogContent>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="brand"
                        label="Brand"
                        type="text"
                        fullWidth
                        value={newProduct.brand}
                        onChange={handleChange}
                    />
                </DialogContent>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="acquisitionDate"
                        label="Acquisition Date"
                        type="date"
                        fullWidth
                        value={newProduct.acquisitionDate}
                        onChange={handleChange}
                    />
                </DialogContent>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="price"
                        label="Price"
                        type="number"
                        fullWidth
                        value={newProduct.price}
                        onChange={handleChange}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleAddProduct} color="primary" variant="contained">
                        Add Product
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openEdit} onClose={handleCloseEdit}>
                <DialogTitle>Edit Product</DialogTitle>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="name"
                        label="Product Name"
                        type="text"
                        fullWidth
                        value={editProduct.name}
                        onChange={handleChangeEdit}
                    />
                </DialogContent>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="description"
                        label="Description"
                        type="text"
                        fullWidth
                        value={editProduct.description}
                        onChange={handleChangeEdit}
                    />
                </DialogContent>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="brand"
                        label="Brand"
                        type="text"
                        fullWidth
                        value={editProduct.brand}
                        onChange={handleChangeEdit}
                    />
                </DialogContent>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="acquisitionDate"
                        label="Acquisition Date"
                        type="date"
                        fullWidth
                        value={editProduct.acquisitionDate}
                        onChange={handleChangeEdit}
                    />
                </DialogContent>
                <DialogContent>
                    <TextField
                        margin="dense"
                        name="price"
                        label="Price"
                        type="number"
                        fullWidth
                        value={editProduct.price}
                        onChange={handleChangeEdit}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseEdit} color="primary">
                        Cancel
                    </Button>
                    <Button onClick={handleProductEdit} color="primary" variant="contained">
                        Update Product
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

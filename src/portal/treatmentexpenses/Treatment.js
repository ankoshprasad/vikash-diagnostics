import React, { useState, useEffect,useRef} from 'react';
import { useReactToPrint } from 'react-to-print';
import { addTreatment, editTreatment, fetchTreatment, fetchTreatmentLoad, deleteTreatment } from '../../service/commonservice';
import '../../App.css';
import { Modal, Button } from 'react-bootstrap';
import { useFormik } from 'formik';
import { months } from "../../time/months";
import { years } from "../../time/years";
import { useDynamicYears } from "../../time/years";


const Treatment = React.forwardRef((props, ref) => {
	const [agreement, setAgreement] = useState(false);
	const dynamicYears = useDynamicYears({
		startingYear: 2021,
		numberOfYears: 4
	});


	const [posts, setPosts] = useState([]);
	const [sums, setSums] = useState('');
	const [resultyear, selectedYear] = useState('');
	const id = 13;
	{/*Add modal*/ }
	const [isShow, invokeModal] = React.useState(false)
	{/*Delete modal*/ }
	const [isdeleteShow, deleteModal] = React.useState(false)

	const initModal = () => {
		return invokeModal(true)
	}
	const initModalhide = () => {
		return invokeModal(false)
	}
	const initDeleteModalhide = () => {
		return deleteModal(false)
	}

	{/*Edit modal*/ }
	const [iseditShow, editModal] = React.useState(false)


	const initEditModal = (info) => {
		console.log(info)
		formikedit.setFieldValue("id", info.id);
		formikedit.setFieldValue("month", info.month);
		formikedit.setFieldValue("year", info.year);
		formikedit.setFieldValue("amount", info.amount);
		formikedit.setFieldValue("patient", info.patient);
		formikedit.setFieldValue("clinic", info.clinic);
		formikedit.setFieldValue("treatment", info.treatment);
		return editModal(!false)
	}
	const initEditModalhide = () => {
		return editModal(false)
	}

	{/*Edit modal*/ }
	const [showResults, setShowResults] = React.useState(false)
	const [noshowResults, nosetShowResults] = React.useState(true)
	const [showTotal, setTotalResults] = React.useState(false)
	const [showTotalg, setTotalgResults] = React.useState(false)
	const [showSuccessEdit, setshowSuccessEdit] = React.useState(false)
	const [showSuccessAdd, setshowSuccessAdd] = React.useState(false)
	const [showSuccessDelete, setshowSuccessDelete] = React.useState(false)
	const handlemyChange = (event) => {
		setAgreement(event.target.checked);
		if (event.target.checked) {
			console.log(event.target.value)
			localStorage.setItem('checkedVal', event.target.value);
		}
	}

	const deleteSelectedData = () => {
		return deleteModal(!false)
	}

	{/* Delete */ }
	const confirmdeleteModal = () => {
		const getCheckedValue = localStorage.getItem('checkedVal');
		var config = { "Access-Control-Allow-Origin": "*" }
		deleteTreatment(getCheckedValue, config, (res) => {
			setshowSuccessDelete(true)
			{/* Reinitializing Get API Begin*/ }
			var config = { "Access-Control-Allow-Origin": "*" }
			fetchTreatmentLoad(config, (res) => {
				setPosts(res.data.items);
				setAgreement(false);
				if (res.data.items.length == 0) {
					setShowResults(true)
					nosetShowResults(false)
				} else {
					setShowResults(false)
					nosetShowResults(true)
				}
				setTimeout(function () {
					setshowSuccessDelete(false)
				}, 3000);
			}, (err) => {
				//error
				setShowResults(true)
				nosetShowResults(false)
			});
			{/* Reinitializing Get API End*/ }
		}, (err) => {
			//error
		});
		return deleteModal(false)
	}
	const componentRef = useRef();
	const handlePrint = useReactToPrint({
		content: () => componentRef.current,
	  });

	const validateData = empData => {
		const errors = {};
		if (!empData.month) {
			errors.month = 'Please Enter Month';
		} else if (empData.month.length > 30) {
			errors.month = 'Month cannot exceed 30 characters';
		}

		if (!empData.year) {
			errors.year = 'Please Enter year';
		}

		if (!empData.amount) {
			errors.amount = 'Please Enter amount';
		}
		if (!empData.patient) {
			errors.patient = 'Please Enter patient';
		}
		if (!empData.clinic) {
			errors.clinic = 'Please Enter clinic';
		}
		if (!empData.treatment) {
			errors.treatment = 'Please Enter treatment';
		}


		return errors;
	};

	{/*Validation for Edit modal*/ }
	const validateeditData = empData => {
		const errors = {};

		if (!empData.amount) {
			errors.amount = 'Please Enter amount';
		}
		if (!empData.patient) {
			errors.patient = 'Please Enter patient';
		}
		if (!empData.clinic) {
			errors.clinic = 'Please Enter clinic';
		}
		if (!empData.treatment) {
			errors.treatment = 'Please Enter treatment';
		}
		return errors;
	};

	{/*Fetch Table Data*/ }
	useEffect(() => {
		var config = { "Access-Control-Allow-Origin": "*" }
		fetchTreatmentLoad(config, (res) => {
			setPosts(res.data.items);
		}, (err) => {
			//error
			setShowResults(true)
			nosetShowResults(false)
		});
	},
		[]);

	{/* Add Data*/ }
	const formik = useFormik({
		initialValues: {
			month: '',
			year: '',
			amount: '',
			patient:'',
			clinic:'',
			treatment:''
		},
		validate: validateData,
		onSubmit: (values, { resetForm }) => {
			var config = { "Access-Control-Allow-Origin": "*" }
			addTreatment(values, config, (res) => {
				setshowSuccessAdd(true)
				{/* Reinitializing Get API Begin*/ }
				var config = { "Access-Control-Allow-Origin": "*" }
				fetchTreatmentLoad(config, (res) => {
					setPosts(res.data.items);
					if (res.data.items.length == 0) {
						setShowResults(true)
						nosetShowResults(false)
					} else {
						setShowResults(false)
						nosetShowResults(true)
					}
					setTimeout(function () {
						setshowSuccessAdd(false)
					}, 3000);
				}, (err) => {
					//error
					setShowResults(true)
					nosetShowResults(false)
				});
				{/* Reinitializing Get API End*/ }
				return invokeModal(false)
			}, (err) => {
				//error
			});
			resetForm();
		}
	});

	{/* Filter select box get data*/ }

	const formikfilter = useFormik({
		initialValues: {
			month: '',
			year: '',
			amount: '',
			patient:'',
			clinic:'',
			treatment:''
		},
		//  validate: validatefData,
		onSubmit: values => {
			//  resetForm();
			var config = { "Access-Control-Allow-Origin": "*" }
			fetchTreatment(values.year, config, (res) => {
				selectedYear(values.year);
				if (values.year == '') {
					setTotalResults(false)
					setTotalgResults(true)
				}
				else {
					setTotalResults(true)
					setTotalgResults(false)
				}
				if (res.data.items.length === 0) {
					setShowResults(true)
					nosetShowResults(false)
				} else {
					setShowResults(false)
					nosetShowResults(true)
				}
				setPosts(res.data.items);
				/* Adding amount Year Wise*/
				var objects = [];
				res.data.items.forEach(
					(s) => objects.push(s.amount)
				);
				const sum = objects.reduce((partialSum, a) => partialSum + a, 0);
				const dataSum = sum.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
				setSums(dataSum)
			}, (err) => {
				//error
				setShowResults(true)
				nosetShowResults(false)
			});
		}
	});

	{/* Edit box get data*/ }

	const formikedit = useFormik({
		initialValues: {
			id: '',
			month: '',
			year: '',
			amount: '',
			patient:'',
			clinic:'',
			treatment:''
		},
		validate: validateeditData,
		onSubmit: values => {
			console.log(values);
			//  resetForm();
			var config = { "Access-Control-Allow-Origin": "*" }
			editTreatment(values, config, (res) => {
				setshowSuccessEdit(true)
				{/* Reinitializing Get API Begin*/ }
				var config = { "Access-Control-Allow-Origin": "*" }
				fetchTreatmentLoad(config, (res) => {
					setPosts(res.data.items);
				}, (err) => {
					//error
					setShowResults(true)
					nosetShowResults(false)
				});
				{/* Reinitializing Get API End*/ }
				setTimeout(function () {
					setshowSuccessEdit(false)
				}, 3000);
				return editModal(false)
			}, (err) => {
				//error
			});
		}
	});

	const Results = () => (
		<div id="results" className="search-results">
			No data found
		</div>
	)
	const getColor = (amount) => {
		if (amount > 5000) return 'red';
		if (amount < 5000) return 'green';
		return '';
	};
	return (
		<>
			<div className='text-end w-100'>
				{showSuccessEdit ? <div className="alert alert-success success-block">
					<strong>Success!</strong> Data edited successfully.
				</div> : <></>}
			</div>
			<div className='text-end w-100'>
				{showSuccessAdd ? <div className="alert alert-success success-block">
					<strong>Success!</strong> Data added successfully.
				</div> : <></>}
			</div>
			<div className='text-end w-100'>
				{showSuccessDelete ? <div className="alert alert-success success-block">
					<strong>Success!</strong> Data deleted successfully.
				</div> : <></>}
			</div>
			<div className='mt-3 row mx-0' ref={componentRef}>
			<div><h5  className="float-start">Expenses Details</h5><button className="float-end btn btn-success" onClick={handlePrint}>Print this out!</button></div>
				<div className='d-block '>
					<div className='my-3 me-2 float-start w-60'>
						<form onSubmit={formikfilter.handleSubmit}>
							<div className='d-flex'>
								<div className='me-4 w-select'>
									<select className="form-select" name="year" id="year" value={formikfilter.values.year} onChange={formikfilter.handleChange} onBlur={formikfilter.handleBlur}>
										<option value="">ALL</option>
										{years.map((key, index) => (
											<option value={key} key={index}>
												{key}
											</option>
										))}
									</select>
									{formikfilter.touched.month && formikfilter.errors.month ? <span style={{ color: 'red' }}>{formikfilter.errors.month}</span> : null}
								</div>
								<div>
									<button className="btn btn-blue float-end" type="submit">Filter Data</button>
								</div>
							</div>
						</form>
					</div>
					<div className='d-block my-3 me-2 float-end'><Button className='btn-danger' disabled={!agreement} onClick={deleteSelectedData}>Delete</Button> <Button className='btn-blue' onClick={initModal}>Add expenses</Button></div>

				</div>
				{showTotal ? <div className='text-end'><p>Total expenses in {resultyear} is  <strong>{sums}</strong></p></div> : null}
				{showTotalg ? <div className='text-end'><p>Total expenses is <strong>{sums}</strong></p></div> : null}

				<div className='d-block text-center'>{showResults ? <Results /> : null}</div>
				<div>   {noshowResults ?

					<table className="table table-bordered mb-5">
						<thead>
							<tr>
								<th>Month</th>
								<th>Year</th>
								<th>Amount</th>
								<th>Patient</th>
								<th>Clinic</th>
								<th>Treatment</th>
								<th>Edit</th>
								<th>Delete</th>
							</tr>
						</thead>
						<tbody>
							{posts.map(post => {
								return (
									<tr key={post.id} >
										<td>{post.month}</td>
										<td>{post.year}</td>
										<td style={{ color: getColor(post.amount) }}>{post.amount}</td>
										<td>{post.patient}</td>
										<td>{post.clinic}</td>
										<td>{post.treatment}</td>
										<td><button onClick={() => { initEditModal(post) }} className='btn btn-blue px-4 py-1' type="button">Edit</button></td>
										<td><input className='form-check-input' name='deleteradio' value={post.id} onChange={(e) => handlemyChange(e)} type="radio" /></td>
									</tr>
								)
							})}
						</tbody>
					</table> : null}</div>

			</div>
			{/* Add Modal*/}
			<Modal show={isShow}>
				<Modal.Header closeButton onClick={initModalhide}>
					<Modal.Title>Add Your Expenses</Modal.Title>
				</Modal.Header>
				<Modal.Body>
					<form onSubmit={formik.handleSubmit}>
						<div className="form-group mb-3">
							<label htmlFor="month">Enter Month : </label>
							<select className="form-select" name="month" id="month" value={formik.values.month} onChange={formik.handleChange} onBlur={formik.handleBlur}>
								<option value="">Select Month</option>
								{months.map((key, index) => (
									<option value={key} key={index}>
										{key}
									</option>
								))}
							</select>
							{formik.touched.month && formik.errors.month ? <span style={{ color: 'red' }}>{formik.errors.month}</span> : null}
						</div>

						<div className="form-group mb-3">
							<label htmlFor="year">Enter Year : </label>
							<select className="form-select" name="year" id="year" value={formik.values.year} onChange={formik.handleChange} onBlur={formik.handleBlur}>
								<option value="">Select Year</option>
								{dynamicYears.map((key, index) => (
									<option value={key} key={index}>
										{key}
									</option>
								))}
							</select>
							{formik.touched.month && formik.errors.year ? <span style={{ color: 'red' }}>{formik.errors.year}</span> : null}
						</div>

						<div className="form-group mb-3">
							<label htmlFor="amount">Enter amount : </label>
							<input type="number" className="form-control" name="amount" id="amount" value={formik.values.amount}
								onChange={formik.handleChange}></input>
							{formik.touched.amount && formik.errors.amount ? <span style={{ color: 'red' }}>{formik.errors.amount}</span> : null}
						</div>
						<div className="form-group mb-3">
							<label htmlFor="patient">Enter patient : </label>
							<input type="text" className="form-control" name="patient" id="patient" value={formik.values.patient}
								onChange={formik.handleChange}></input>
							{formik.touched.patient && formik.errors.patient ? <span style={{ color: 'red' }}>{formik.errors.patient}</span> : null}
						</div>
						<div className="form-group mb-3">
							<label htmlFor="clinic">Enter clinic : </label>
							<input type="text" className="form-control" name="clinic" id="clinic" value={formik.values.clinic}
								onChange={formik.handleChange}></input>
							{formik.touched.clinic && formik.errors.clinic ? <span style={{ color: 'red' }}>{formik.errors.clinic}</span> : null}
						</div>
						<div className="form-group mb-3">
							<label htmlFor="treatment">Enter treatment : </label>
							<input type="text" className="form-control" name="treatment" id="treatment" value={formik.values.treatment}
								onChange={formik.handleChange}></input>
							{formik.touched.treatment && formik.errors.treatment ? <span style={{ color: 'red' }}>{formik.errors.treatment}</span> : null}
						</div>
						<button className="btn btn-blue float-end mt-3" type="submit">Add Data</button>
					</form>
				</Modal.Body>
			</Modal>

			{/* Edit Modal*/}

			<Modal show={iseditShow}>
				<Modal.Header closeButton onClick={initEditModalhide}>
					<Modal.Title>Update Your Expenses</Modal.Title>
				</Modal.Header>
				<Modal.Body>
					<form onSubmit={formikedit.handleSubmit}>
						<div className="form-group mb-3">
							<input type="hidden" className="form-control" name="id" id="id" value={formikedit.values.id}
								onChange={formikedit.handleChange}></input>

							<label htmlFor="month">Enter Month : </label>
							<select className="form-select" name="month" id="month" value={formikedit.values.month} onChange={formikedit.handleChange} onBlur={formikedit.handleBlur}>
								<option value="">Select Month</option>
								{months.map((key, index) => (
									<option value={key} key={index}>
										{key}
									</option>
								))}
							</select>
							{formikedit.touched.month && formikedit.errors.month ? <span style={{ color: 'red' }}>{formikedit.errors.month}</span> : null}
						</div>

						<div className="form-group mb-3">
							<label htmlFor="year">Enter Year : </label>
							<select className="form-select" name="year" id="year" value={formikedit.values.year} onChange={formikedit.handleChange} onBlur={formikedit.handleBlur}>
								<option value="">Select Year</option>
								{dynamicYears.map((key, index) => (
									<option value={key} key={index}>
										{key}
									</option>
								))}
							</select>
							{formikedit.touched.month && formikedit.errors.year ? <span style={{ color: 'red' }}>{formikedit.errors.year}</span> : null}
						</div>
						<div className="form-group mb-3">
							<label htmlFor="amount">Enter amount : </label>
							<input type="number" className="form-control" name="amount" id="amount" value={formikedit.values.amount}
								onChange={formikedit.handleChange}>
							</input>
							{formikedit.touched.amount && formikedit.errors.amount ? <span style={{ color: 'red' }}>{formikedit.errors.amount}</span> : null}
						</div>

						<div className="form-group mb-3">
							<label htmlFor="patient">Enter patient : </label>
							<input type="text" className="form-control" name="patient" id="patient" value={formikedit.values.patient}
								onChange={formikedit.handleChange}>
							</input>
							{formikedit.touched.patient && formikedit.errors.patient ? <span style={{ color: 'red' }}>{formikedit.errors.patient}</span> : null}
						</div>
						<div className="form-group mb-3">
							<label htmlFor="clinic">Enter clinic : </label>
							<input type="text" className="form-control" name="clinic" id="clinic" value={formikedit.values.clinic}
								onChange={formikedit.handleChange}>
							</input>
							{formikedit.touched.clinic && formikedit.errors.clinic ? <span style={{ color: 'red' }}>{formikedit.errors.clinic}</span> : null}
						</div>
						<div className="form-group mb-3">
							<label htmlFor="treatment">Enter treatment : </label>
							<input type="text" className="form-control" name="treatment" id="treatment" value={formikedit.values.treatment}
								onChange={formikedit.handleChange}>
							</input>
							{formikedit.touched.treatment && formikedit.errors.treatment ? <span style={{ color: 'red' }}>{formikedit.errors.treatment}</span> : null}
						</div>

						<button className="btn btn-blue float-end mt-3" type="submit">Update Data</button>
					</form>
				</Modal.Body>
			</Modal>

			{/* Delete Modal Start */}

			<Modal show={isdeleteShow}>
				<Modal.Header closeButton onClick={initDeleteModalhide}>
					<Modal.Title>Delete Confirmation</Modal.Title>
				</Modal.Header>

				<Modal.Body><div className="alert alert-danger">Are you sure you want to delete ?</div></Modal.Body>
				<Modal.Footer>
					<Button variant="default" onClick={initDeleteModalhide}>
						Cancel
					</Button>
					<Button variant="danger" onClick={confirmdeleteModal}>
						Delete
					</Button>
				</Modal.Footer>
			</Modal>
			{/* Delete Modal Ends */}
		</>
	);
})

export default Treatment;
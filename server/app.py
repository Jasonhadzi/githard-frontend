# Import necessary libraries and modules
from flask import Flask, request, jsonify, send_from_directory
import os
import requests
from flask_cors import CORS

# Initialize a new Flask web application - specify static files are in build directory
app = Flask(__name__, static_folder='build')
CORS(app)  # Enable CORS for all routes

# Configure Flask from environment variables
app.config['DEBUG'] = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'

# Microservice URLs - can be configured via environment variables
HARDWARE_SERVICE_URL = os.environ.get('HARDWARE_SERVICE_URL', 'http://localhost:5002')
PROJECT_SERVICE_URL = os.environ.get('PROJECT_SERVICE_URL', 'http://localhost:5003')
USER_SERVICE_URL = os.environ.get('USER_SERVICE_URL', 'http://localhost:5004')
DEWEY_SERVICE_URL = os.environ.get('DEWEY_SERVICE_URL', 'http://localhost:5005')

def forward_request(service_url, endpoint, method='GET', data=None, params=None):
    """
    Forward a request to a microservice.
    
    Args:
        service_url: Base URL of the microservice
        endpoint: API endpoint path
        method: HTTP method (GET, POST, etc.)
        data: Request body data (for POST requests)
        params: Query parameters (for GET requests)
    
    Returns:
        tuple: (response_data, status_code)
    """
    try:
        url = f"{service_url}{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if method == 'GET':
            response = requests.get(url, params=params, headers=headers, timeout=10)
        elif method == 'POST':
            response = requests.post(url, json=data, headers=headers, timeout=10)
        else:
            return {'error': 'Unsupported HTTP method'}, 405
        
        # Try to parse JSON response
        try:
            return response.json(), response.status_code
        except:
            return {'error': 'Invalid response from service'}, response.status_code
            
    except requests.exceptions.RequestException as e:
        return {'error': f'Service unavailable: {str(e)}'}, 503

@app.route('/api', methods=['POST'])
def api():
    data = request.json
    if data.get('input') == 'githard':
        return jsonify({'response': 'Hello, team githard!'})
    else:
        return jsonify({'response': 'User Not Found'}), 404

# Catch-all route - ensures that any route not handled by the back-end API
# will be handled by the front-end, which is necessary for client-side routing
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path != "" and os.path.exists(app.static_folder + '/' + path):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')

# ==================== USER SERVICE ROUTES ====================

@app.route('/login', methods=['POST'])
def login():
    """Forward login request to user service"""
    data = request.get_json()
    response_data, status_code = forward_request(
        USER_SERVICE_URL, 
        '/login', 
        method='POST', 
        data=data
    )
    return jsonify(response_data), status_code

@app.route('/add_user', methods=['POST'])
def add_user():
    """Forward add user request to user service"""
    data = request.get_json()
    response_data, status_code = forward_request(
        USER_SERVICE_URL, 
        '/add_user', 
        method='POST', 
        data=data
    )
    return jsonify(response_data), status_code

@app.route('/get_user_projects_list', methods=['POST'])
def get_user_projects_list():
    """Forward get user projects list request to user service"""
    data = request.get_json()
    response_data, status_code = forward_request(
        USER_SERVICE_URL, 
        '/get_user_projects_list', 
        method='POST', 
        data=data
    )
    return jsonify(response_data), status_code

# ==================== PROJECT SERVICE ROUTES ====================

@app.route('/create_project', methods=['POST'])
def create_project():
    """
    Create project - requires coordination between project and user services.
    Creates project and adds creator to both project and user's project list.
    """
    data = request.get_json()
    project_id = data.get('projectId')
    user_id = data.get('userId')
    
    if not user_id:
        return jsonify({"status": "failure", "message": "User ID missing"}), 401
    
    # Create project in project service
    project_response_data, project_status_code = forward_request(
        PROJECT_SERVICE_URL, 
        '/create_project', 
        method='POST', 
        data=data
    )
    
    if project_status_code != 200:
        return jsonify(project_response_data), project_status_code
    
    # If project creation succeeded, update user's project list in user service
    user_response_data, user_status_code = forward_request(
        USER_SERVICE_URL, 
        '/join_project', 
        method='POST', 
        data={'userId': user_id, 'projectId': project_id}
    )
    
    # If user service fails, we still succeeded in creating project
    # but we should log this or handle it appropriately
    if user_status_code != 200:
        # Log error but don't fail the request since project was created
        print(f"Warning: Failed to update user project list: {user_response_data}")
    
    return jsonify(project_response_data), project_status_code

@app.route('/join_project', methods=['POST'])
def join_project():
    """
    Join project - requires coordination between project and user services.
    First add user to project, then update user's project list.
    """
    data = request.get_json()
    project_id = data.get('projectId')
    user_id = data.get('userId')
    
    if not project_id or not user_id:
        return jsonify({'status': 'failure', 'message': 'Missing projectId or userId'}), 400
    
    # First, add user to project in project service
    project_response_data, project_status_code = forward_request(
        PROJECT_SERVICE_URL, 
        '/join_project', 
        method='POST', 
        data=data
    )
    
    if project_status_code != 200:
        return jsonify(project_response_data), project_status_code
    
    # If project service succeeded, update user's project list in user service
    user_response_data, user_status_code = forward_request(
        USER_SERVICE_URL, 
        '/join_project', 
        method='POST', 
        data=data
    )
    
    # If user service fails, we still succeeded in adding to project
    # but we should log this or handle it appropriately
    if user_status_code != 200:
        # Log error but don't fail the request since project was added
        print(f"Warning: Failed to update user project list: {user_response_data}")
    
    return jsonify(project_response_data), project_status_code

@app.route('/get_project_info', methods=['GET'])
def get_project_info():
    """Forward get project info request to project service"""
    project_id = request.args.get('projectId')
    params = {'projectId': project_id} if project_id else None
    response_data, status_code = forward_request(
        PROJECT_SERVICE_URL, 
        '/get_project_info', 
        method='GET', 
        params=params
    )
    return jsonify(response_data), status_code

# ==================== HARDWARE SERVICE ROUTES ====================

@app.route('/get_hw_info', methods=['GET'])
def get_hw_info():
    """Forward get hardware info request to hardware service"""
    hw_set_name = request.args.get('hwSetName')
    params = {'hwSetName': hw_set_name} if hw_set_name else None
    response_data, status_code = forward_request(
        HARDWARE_SERVICE_URL, 
        '/get_hw_info', 
        method='GET', 
        params=params
    )
    return jsonify(response_data), status_code

@app.route('/check_out', methods=['POST'])
def check_out():
    """
    Forward check out request to hardware service, then update project service.
    """
    data = request.get_json()
    
    # First, check out from hardware service
    response_data, status_code = forward_request(
        HARDWARE_SERVICE_URL, 
        '/check_out', 
        method='POST', 
        data=data
    )
    
    # If checkout was successful, update project service
    if status_code == 200:
        project_id = data.get('projectId')
        hw_set_name = data.get('hwSetName')
        qty = data.get('qty')
        
        print(f"DEBUG: Checkout successful, updating project service. projectId={project_id}, hwSetName={hw_set_name}, qty={qty}")
        
        if project_id and hw_set_name and qty:
            # Update project's hwSets field
            update_data = {
                'projectId': project_id,
                'hwSetName': hw_set_name,
                'qty': qty  # Positive for checkout
            }
            print(f"DEBUG: Calling project service: {PROJECT_SERVICE_URL}/update_hw_usage with data: {update_data}")
            project_response, project_status = forward_request(
                PROJECT_SERVICE_URL,
                '/update_hw_usage',
                method='POST',
                data=update_data
            )
            print(f"DEBUG: Project service response: status={project_status}, response={project_response}")
            # Log if project update fails, but don't fail the request
            if project_status != 200:
                print(f"Warning: Failed to update project hwSets: {project_response}")
        else:
            print(f"Warning: Missing required fields for project update. projectId={project_id}, hwSetName={hw_set_name}, qty={qty}")
    
    return jsonify(response_data), status_code

@app.route('/check_in', methods=['POST'])
def check_in():
    """
    Forward check in request to hardware service, then update project service.
    """
    data = request.get_json()
    
    # First, check in to hardware service
    response_data, status_code = forward_request(
        HARDWARE_SERVICE_URL, 
        '/check_in', 
        method='POST', 
        data=data
    )
    
    # If checkin was successful, update project service
    if status_code == 200:
        project_id = data.get('projectId')
        hw_set_name = data.get('hwSetName')
        qty = data.get('qty')
        
        print(f"DEBUG: Checkin successful, updating project service. projectId={project_id}, hwSetName={hw_set_name}, qty={qty}")
        
        if project_id and hw_set_name and qty:
            # Update project's hwSets field (negative qty for checkin)
            update_data = {
                'projectId': project_id,
                'hwSetName': hw_set_name,
                'qty': -qty  # Negative for checkin
            }
            print(f"DEBUG: Calling project service: {PROJECT_SERVICE_URL}/update_hw_usage with data: {update_data}")
            project_response, project_status = forward_request(
                PROJECT_SERVICE_URL,
                '/update_hw_usage',
                method='POST',
                data=update_data
            )
            print(f"DEBUG: Project service response: status={project_status}, response={project_response}")
            # Log if project update fails, but don't fail the request
            if project_status != 200:
                print(f"Warning: Failed to update project hwSets: {project_response}")
        else:
            print(f"Warning: Missing required fields for project update. projectId={project_id}, hwSetName={hw_set_name}, qty={qty}")
    
    return jsonify(response_data), status_code

@app.route('/get_all_hw_names', methods=['GET'])
def get_all_hw_names():
    """Forward get all hardware names request to hardware service"""
    response_data, status_code = forward_request(
        HARDWARE_SERVICE_URL, 
        '/get_all_hw_names', 
        method='GET'
    )
    return jsonify(response_data), status_code

# ==================== DEWEY SERVICE ROUTES ====================

@app.route('/api/brands', methods=['GET'])
def get_brands():
    """Forward brands request to dewey service"""
    response_data, status_code = forward_request(
        DEWEY_SERVICE_URL, 
        '/api/brands', 
        method='GET'
    )
    return jsonify(response_data), status_code

@app.route('/api/daily-spend', methods=['GET'])
def get_daily_spend():
    """Forward daily spend request to dewey service"""
    response_data, status_code = forward_request(
        DEWEY_SERVICE_URL, 
        '/api/daily-spend', 
        method='GET'
    )
    return jsonify(response_data), status_code

# Main entry point for the application
if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(debug=False, host='0.0.0.0', port=port)


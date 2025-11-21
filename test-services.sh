#!/bin/bash

# Test script to verify all services are running and connected

echo "🧪 Testing Githard Microservices..."
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test function
test_service() {
    local name=$1
    local url=$2
    local expected_status=$3
    
    echo -n "Testing $name... "
    response=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null)
    
    if [ "$response" == "$expected_status" ] || [ "$response" == "200" ]; then
        echo -e "${GREEN}✓ OK${NC} (HTTP $response)"
        return 0
    else
        echo -e "${RED}✗ FAILED${NC} (HTTP $response)"
        return 1
    fi
}

# Test all services
echo "Testing service endpoints..."
echo ""

failed=0

test_service "Hardware Service" "http://localhost:5002/" "200" || failed=1
test_service "Project Service" "http://localhost:5003/" "200" || failed=1
test_service "User Service" "http://localhost:5004/" "200" || failed=1
test_service "Frontend/API Gateway" "http://localhost:5001/" "200" || failed=1

echo ""
echo "Testing API Gateway routing..."
echo ""

# Test API Gateway routes
test_service "API Gateway - Hardware Info" "http://localhost:5001/get_hw_info?hwSetName=HWSet1" "404" || failed=1
test_service "API Gateway - Project Info" "http://localhost:5001/get_project_info?projectId=test" "404" || failed=1

echo ""
if [ $failed -eq 0 ]; then
    echo -e "${GREEN}✅ All services are running and accessible!${NC}"
    echo ""
    echo "You can now access the application at: http://localhost:5001"
else
    echo -e "${YELLOW}⚠️  Some services may not be fully configured or running${NC}"
    echo ""
    echo "Check service logs with: docker-compose logs"
fi


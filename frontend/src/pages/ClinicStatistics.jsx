import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { clinicService } from '../services/clinicService';
import { Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { LoadingSpinner, ErrorMessage, PageHeader, Button, Card } from '../components/common';
import { FileDown, Calendar, PawPrint, Users } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const ClinicStatistics = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [statistics, setStatistics] = useState([]);
  const [filteredStats, setFilteredStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedPetType, setSelectedPetType] = useState('ALL');
  const lineChartRef = useRef(null);
  const pieChartRef = useRef(null);

  useEffect(() => {
    fetchStatistics();
  }, [id]);

  useEffect(() => {
    applyFilters();
  }, [statistics, startDate, endDate, selectedPetType]);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      const data = await clinicService.getAdoptionStatistics(id);
      setStatistics(data);
      setFilteredStats(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching adoption statistics:', err);
      setError(err.response?.data?.message || 'Failed to load adoption statistics');
      toast.error('Failed to load adoption statistics');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...statistics];

    // Filter by date range
    if (startDate) {
      filtered = filtered.filter(
        stat => new Date(stat.adoptionDate) >= new Date(startDate)
      );
    }
    if (endDate) {
      filtered = filtered.filter(
        stat => new Date(stat.adoptionDate) <= new Date(endDate)
      );
    }

    // Filter by pet type
    if (selectedPetType !== 'ALL') {
      filtered = filtered.filter(stat => stat.petType === selectedPetType);
    }

    setFilteredStats(filtered);
  };

  // Get unique pet types for filter
  const petTypes = ['ALL', ...new Set(statistics.map(stat => stat.petType))];

  // Prepare data for adoption timeline chart
  const getTimelineData = () => {
    const sortedStats = [...filteredStats].sort(
      (a, b) => new Date(a.adoptionDate) - new Date(b.adoptionDate)
    );

    const monthCounts = {};
    sortedStats.forEach(stat => {
      const month = format(new Date(stat.adoptionDate), 'MMM yyyy');
      monthCounts[month] = (monthCounts[month] || 0) + 1;
    });

    return {
      labels: Object.keys(monthCounts),
      datasets: [
        {
          label: 'Adoptions',
          data: Object.values(monthCounts),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
        },
      ],
    };
  };

  // Prepare data for pet type distribution chart
  const getPetTypeData = () => {
    const typeCounts = {};
    filteredStats.forEach(stat => {
      typeCounts[stat.petType] = (typeCounts[stat.petType] || 0) + 1;
    });

    const colors = [
      'rgba(59, 130, 246, 0.8)',
      'rgba(16, 185, 129, 0.8)',
      'rgba(251, 146, 60, 0.8)',
      'rgba(139, 92, 246, 0.8)',
      'rgba(236, 72, 153, 0.8)',
    ];

    return {
      labels: Object.keys(typeCounts),
      datasets: [
        {
          data: Object.values(typeCounts),
          backgroundColor: colors.slice(0, Object.keys(typeCounts).length),
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    };
  };

  const exportToPDF = async () => {
    try {
      const doc = new jsPDF();
      let yPos = 20;
      
      // Title Page
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('Adoption Statistics Report', 105, yPos, { align: 'center' });
      
      yPos += 10;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated on: ${format(new Date(), 'PPP')}`, 105, yPos, { align: 'center' });
      
      yPos += 15;
      doc.setDrawColor(59, 130, 246);
      doc.setLineWidth(0.5);
      doc.line(14, yPos, 196, yPos);
      
      // Summary Statistics Section
      yPos += 10;
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Summary Statistics', 14, yPos);
      
      yPos += 10;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      
      // Calculate statistics
      const petTypeCounts = {};
      let totalMonths = 0;
      const monthCounts = {};
      
      filteredStats.forEach(stat => {
        petTypeCounts[stat.petType] = (petTypeCounts[stat.petType] || 0) + 1;
        const month = format(new Date(stat.adoptionDate), 'MMM yyyy');
        monthCounts[month] = (monthCounts[month] || 0) + 1;
      });
      
      const uniqueMonths = Object.keys(monthCounts).length;
      const avgPerMonth = uniqueMonths > 0 ? (filteredStats.length / uniqueMonths).toFixed(1) : 0;
      
      // Display summary metrics
      doc.text(`Total Adoptions: ${filteredStats.length}`, 20, yPos);
      yPos += 7;
      doc.text(`Average per Month: ${avgPerMonth}`, 20, yPos);
      yPos += 7;
      doc.text(`Unique Adopters: ${new Set(filteredStats.map(s => s.requesterEmail)).size}`, 20, yPos);
      
      yPos += 10;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Breakdown by Pet Type:', 20, yPos);
      yPos += 7;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      
      Object.entries(petTypeCounts).forEach(([type, count]) => {
        const percentage = ((count / filteredStats.length) * 100).toFixed(1);
        doc.text(`• ${type}: ${count} (${percentage}%)`, 25, yPos);
        yPos += 6;
      });
      
      // Add charts if available
      if (lineChartRef.current && pieChartRef.current) {
        // Add new page for charts
        doc.addPage();
        yPos = 20;
        
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('Visual Analytics', 14, yPos);
        
        yPos += 10;
        doc.setFontSize(12);
        doc.text('Adoptions Over Time', 14, yPos);
        yPos += 5;
        
        // Get line chart image
        const lineCanvas = lineChartRef.current.canvas;
        const lineImage = lineCanvas.toDataURL('image/png');
        doc.addImage(lineImage, 'PNG', 14, yPos, 180, 80);
        
        yPos += 90;
        doc.setFontSize(12);
        doc.text('Distribution by Pet Type', 14, yPos);
        yPos += 5;
        
        // Get pie chart image
        const pieCanvas = pieChartRef.current.canvas;
        const pieImage = pieCanvas.toDataURL('image/png');
        doc.addImage(pieImage, 'PNG', 50, yPos, 100, 80);
      }
      
      // Add table on new page
      doc.addPage();
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Detailed Adoption Records', 14, 20);
      
      autoTable(doc, {
        startY: 30,
        head: [['Date', 'Pet', 'Type', 'Breed', 'Age', 'Adopter', 'Email']],
        body: filteredStats.map(stat => [
          format(new Date(stat.adoptionDate), 'PP'),
          stat.petName,
          stat.petType,
          stat.petBreed || '-',
          stat.petAge ? `${stat.petAge} ${stat.petAge === 1 ? 'year' : 'years'}` : '-',
          stat.requesterName,
          stat.requesterEmail,
        ]),
        styles: { 
          fontSize: 9,
          cellPadding: 3,
        },
        headStyles: { 
          fillColor: [59, 130, 246],
          fontStyle: 'bold',
          fontSize: 10,
        },
        alternateRowStyles: {
          fillColor: [245, 247, 250],
        },
        margin: { top: 30 },
      });
      
      // Save the PDF
      doc.save(`adoption-statistics-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
      toast.success('PDF exported successfully');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast.error('Failed to export PDF');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage message={error} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Adoption Statistics"
        description="View and export adoption statistics for your clinic"
        action={
          <div className="flex gap-2">
            <Button
              onClick={() => navigate(`/clinics/${id}`)}
              variant="secondary"
            >
              Back to Clinic
            </Button>
            <Button
              onClick={exportToPDF}
              disabled={filteredStats.length === 0}
              icon={FileDown}
            >
              Export to PDF
            </Button>
          </div>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <PawPrint className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Adoptions</p>
              <p className="text-2xl font-bold text-gray-900">{filteredStats.length}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredStats.filter(
                  stat =>
                    new Date(stat.adoptionDate).getMonth() === new Date().getMonth() &&
                    new Date(stat.adoptionDate).getFullYear() === new Date().getFullYear()
                ).length}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Unique Adopters</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(filteredStats.map(stat => stat.requesterEmail)).size}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pet Type
            </label>
            <select
              value={selectedPetType}
              onChange={(e) => setSelectedPetType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {petTypes.map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {filteredStats.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <PawPrint className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No adoption statistics available</p>
          </div>
        </Card>
      ) : (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Adoptions Over Time
              </h3>
              <div className="h-64">
                <Line
                  ref={lineChartRef}
                  data={getTimelineData()}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false,
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: {
                          stepSize: 1,
                        },
                      },
                    },
                  }}
                />
              </div>
            </Card>

            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Adoptions by Pet Type
              </h3>
              <div className="h-64 flex items-center justify-center">
                <Pie
                  ref={pieChartRef}
                  data={getPetTypeData()}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                    },
                  }}
                />
              </div>
            </Card>
          </div>

          {/* Adoption Details Table */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Adoption Details
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Pet Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Breed
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Age
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Adopter
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStats.map((stat) => (
                    <tr key={stat.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {format(new Date(stat.adoptionDate), 'PP')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {stat.petName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {stat.petType}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {stat.petBreed || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {stat.petAge ? `${stat.petAge} ${stat.petAge === 1 ? 'year' : 'years'}` : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {stat.requesterName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {stat.requesterEmail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default ClinicStatistics;

import CareerTemplate from '@/components/features/careers/CareerTemplate';
import { CAREER_DEPARTMENTS } from '@/data/careers';
import { breadcrumbJsonLd, careerDepartmentJsonLd, serializeJsonLd } from '@/lib/structuredData';

const electricalData = CAREER_DEPARTMENTS.electrical;

export default function ElectricalCareers() {
  return (
    <>
      <script type="application/ld+json">
        {serializeJsonLd([
          careerDepartmentJsonLd({
            path: '/careers/electrical',
            departmentName: 'Electrical Engineering',
            roles: electricalData.roles,
          }),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Electrical Engineering Careers', path: '/careers/electrical' },
          ]),
        ])}
      </script>
      <CareerTemplate data={electricalData} />
    </>
  );
}

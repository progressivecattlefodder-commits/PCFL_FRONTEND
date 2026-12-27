'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Target, Eye as EyeIcon, Phone, Mail, MapPin, Briefcase } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/query-client';
import { imagekitUrl } from '@/lib/imagekit-url';
import { ContentBlock, ContactInfo } from '@/types';
import { useLanguage } from '@/lib/language-context';
import { useCompanyDetails } from '@/lib/use-company-details';

interface BoardMember {
  id: string | number;
  full_name: string;
  title: string;
  honorifics?: string;
  bio?: string;
  translations?: { ne?: Record<string, unknown> };
  image_url?: string;
  sort_order?: number;
  is_published?: boolean;
}

interface TeamMember {
  id: string;
  full_name: string;
  title: string;
  honorifics?: string;
  translations?: { ne?: Record<string, unknown> };
  image_url?: string;
}

// Helper to resolve absolute image URLs
const resolveImageUrl = (url?: string) => {
  if (!url) return '';

  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:')
  ) {
    return url;
  }

  if (url.startsWith('/images/')) return url;

  return `/${url.replace(/^\//, '')}`;
};

// Animation Configurations
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

function BoardMemberCard({ member }: { member: BoardMember }) {
  const { t, text } = useLanguage();
  const resolvedUrl = resolveImageUrl(member.image_url);
  const [imgSrc, setImgSrc] = useState<string>(resolvedUrl);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImgSrc(resolveImageUrl(member.image_url));
    setHasError(false);
  }, [member.image_url]);

  const statusPrefix = member.honorifics ? `${member.honorifics.trim()} ` : '';
  const showFullBio = isExpanded || isHovered;

  return (
    <motion.div
      variants={fadeInUp}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="bg-white rounded-3xl shadow-sm border border-gray-100 p-7 hover:shadow-xl transition-all duration-300 flex flex-col items-center w-full group"
    >
      {/* Avatar Container */}
      <div className="relative w-32 h-32 rounded-full overflow-hidden bg-pcfi-green-50 mb-5 shrink-0 border-2 border-pcfi-green-100 group-hover:border-pcfi-green-600 transition-colors shadow-sm flex items-center justify-center">
        {imgSrc && !hasError ? (
          <Image
            src={imagekitUrl(imgSrc, 640, 70)}
            alt={text(member.full_name, member.translations?.ne, 'full_name')}
            fill
            sizes="128px"
            className="object-cover object-top group-hover:scale-105 transition-transform duration-500 ease-out"
            onError={() => setHasError(true)}
            unoptimized
          />
        ) : (
          <span className="text-3xl font-bold text-pcfi-green-700 font-display">
            {text(member.full_name, member.translations?.ne, 'full_name').charAt(0)}
          </span>
        )}
      </div>

      {/* Header Information */}
      <div className="text-center mb-4">
        <h3 className="font-display text-xl font-bold text-pcfi-green-900 leading-snug">
          {statusPrefix && <span className="font-medium">{statusPrefix}</span>}
          {text(member.full_name, member.translations?.ne, 'full_name')}
        </h3>

        <p className="text-xs font-semibold uppercase tracking-wider text-pcfi-gold-600 mt-1">
          {text(member.title, member.translations?.ne, 'title')}
        </p>
      </div>

      {/* Bio Paragraph */}
      {member.bio && (
        <div className="w-full pt-4 border-t border-gray-100 text-left">
          <p
            className={`text-gray-600 text-sm leading-relaxed transition-all duration-300 ${
              showFullBio ? '' : 'line-clamp-4'
            }`}
          >
            {text(member.bio, member.translations?.ne, 'bio')}
          </p>

          {member.bio.length > 140 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="mt-3 text-xs font-semibold text-pcfi-green-700 hover:text-pcfi-green-900 inline-flex items-center gap-1 focus:outline-none"
            >
              <span>{showFullBio ? t('Read Less') : t('Read Full Bio')}</span>
              <span className="text-base leading-none">
                {showFullBio ? '↑' : '→'}
              </span>
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}

function EmployeeCard({ employee }: { employee: TeamMember }) {
  const { text } = useLanguage();
  const employeeName = text(employee.full_name, employee.translations?.ne, 'full_name');
  const resolvedUrl = resolveImageUrl(employee.image_url);
  const [avatarSrc, setAvatarSrc] = useState<string>(resolvedUrl);
  const [hasError, setHasError] = useState(false);

  const statusPrefix = employee.honorifics ? `${employee.honorifics.trim()} ` : '';

  useEffect(() => {
    setAvatarSrc(resolveImageUrl(employee.image_url));
    setHasError(false);
  }, [employee.image_url]);

  return (
    <motion.div
      variants={fadeInUp}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex items-center p-5 gap-4 group"
    >
      <div className="relative w-20 h-20 rounded-full overflow-hidden bg-pcfi-green-100 shrink-0 border-2 border-pcfi-green-500 shadow-sm group-hover:border-pcfi-gold-500 transition-colors flex items-center justify-center">
        {avatarSrc && !hasError ? (
          <Image
            src={imagekitUrl(avatarSrc, 160, 60)}
            alt={employeeName || 'Team Member'}
            fill
            sizes="80px"
            className="object-cover group-hover:scale-110 transition-transform duration-300"
            onError={() => setHasError(true)}
            unoptimized
          />
        ) : (
          <span className="text-xl font-bold text-pcfi-green-800 font-display">
            {employeeName?.charAt(0) || 'E'}
          </span>
        )}
      </div>

      <div className="overflow-hidden">
        <h4 className="font-display text-base font-bold text-gray-900 group-hover:text-pcfi-green-700 transition-colors truncate">
          {statusPrefix && (
            <span className="text-pcfi-green-600 font-normal mr-1">
              {statusPrefix}
            </span>
          )}
          {employeeName}
        </h4>

        <div className="flex items-center gap-1.5 text-xs text-pcfi-green-700 font-medium mt-1">
          <Briefcase className="w-3.5 h-3.5 shrink-0 text-pcfi-gold-600" />
          <span className="font-bold text-md text-pcfi-gold-600 truncate">
            {text(employee.title, employee.translations?.ne, 'title')}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function AboutPage() {
  const { t, text } = useLanguage();
  const companyDetails = useCompanyDetails();
  const { data: fetchedAbout, isPending: aboutPending } = useQuery({
    queryKey: queryKeys.public.about,
    queryFn: async () => {
      const [aboutRes, boardRes, employeeRes] = await Promise.all([
        api.getAbout().catch(() => null),
        api.getBoardMembers().catch(() => null),
        api.getPublicTeamMembers().catch(() => null),
      ]);
      const extractData = (res: any) => Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
      const blocks: Record<string, ContentBlock> = {};
      extractData(aboutRes).forEach((block: ContentBlock) => { blocks[block.key] = block; });
      const board = extractData(boardRes) as BoardMember[];
      const staff = extractData(employeeRes) as TeamMember[];
      return {
        blocks,
        boardMembers: board,
        employees: staff,
      };
    },
  });
  const { data: contactBlock } = useQuery({
    queryKey: queryKeys.public.contact,
    queryFn: async () => {
      const res = await api.getContactInfo();
      if (!res.success || !res.data) throw new Error('Failed to load contact info');
      return res.data;
    },
  });
  const blocks = fetchedAbout?.blocks ?? {};
  const contact = contactBlock?.metadata as ContactInfo | undefined;
  const nepaliMetadata = contactBlock?.translations?.ne?.metadata;
  const contactNe = nepaliMetadata && typeof nepaliMetadata === 'object'
    ? nepaliMetadata as Record<string, unknown> : {};
  const contactPhones = companyDetails
    ? companyDetails.contact_numbers.filter(Boolean)
    : (contact?.phone_cor || contact?.phone || '').split(/\s*\/\s*/).filter(Boolean);
  const contactEmails = companyDetails
    ? [companyDetails.primary_email, ...companyDetails.secondary_emails].filter(Boolean)
    : contact?.email ? [contact.email] : [];
  const officeLocation = companyDetails?.office_location || (contact ? text(contact.address, contactNe, 'address') : '');
  const boardMembers = fetchedAbout?.boardMembers ?? [];
  const employees = fetchedAbout?.employees ?? [];
  const chairman = boardMembers.find((member) => member.title === 'Executive Chairman');
  const isLoading = aboutPending;
  return (
    <PublicLayout>

      {/* Header Banner */}
      <section className="relative bg-pcfi-green-800 py-16 text-center overflow-hidden">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="max-w-4xl mx-auto px-4"
        >
          <motion.p
            variants={fadeInUp}
            className="text-pcfi-gold-400 font-semibold text-sm uppercase tracking-widest mb-2"
          >
            {t('Get to Know Us')}
          </motion.p>

          <motion.h1
            variants={fadeInUp}
            className="font-display text-3xl md:text-5xl font-bold text-white"
          >
            {t('About Us')}
          </motion.h1>
        </motion.div>
      </section>

      {/* Company Intro Section */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
        variants={fadeInUp}
        className="py-16 bg-white"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="section-subheading">
            {t('Who We Are')}
          </p>

          <h2 className="section-heading">
            {text(blocks.about_company?.title || '', blocks.about_company?.translations?.ne, 'title')}
          </h2>

          <p className="text-gray-600 leading-relaxed text-lg">
            {isLoading
              ? t('Loading…')
              : text(blocks.about_company?.content || '', blocks.about_company?.translations?.ne, 'content')}
          </p>
        </div>
      </motion.section>

      {/* Chairman Message */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
        variants={staggerContainer}
        className="py-16 bg-pcfi-green-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

            <motion.div
              variants={fadeInUp}
              className="flex justify-center lg:order-2"
            >
              <div className="relative">
                <div className="w-52 h-64 bg-pcfi-green-200 rounded-2xl" />

                <div className="absolute -top-4 -left-4 w-52 h-64 rounded-2xl" />

                <div className="absolute inset-0 flex items-center justify-center">
                  {chairman?.image_url && <div className="w-48 h-60 rounded-2xl overflow-hidden shadow-xl">
                    <Image
                      src={imagekitUrl(chairman.image_url!, 640, 75)}
                      alt="Chairman"
                      width={192}
                      height={240}
                      className="object-cover w-full h-full"
                    />
                  </div>}
                </div>
              </div>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="lg:order-1"
            >
              <p className="section-subheading">
                {t('Leadership')}
              </p>

              <h2 className="section-heading">
                {t('Message from our Chairman')}
              </h2>

              <blockquote className="text-gray-700 text-lg leading-relaxed italic border-l-4 border-pcfi-gold-500 pl-6">
                {text(blocks.chairman_message?.content || '', blocks.chairman_message?.translations?.ne, 'content')}
              </blockquote>
            </motion.div>

          </div>
        </div>
      </motion.section>

      {/* Mission & Vision */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
        variants={staggerContainer}
        className="py-16 bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-12">
            <p className="section-subheading">
              {t('Our Purpose')}
            </p>

            <h2 className="section-heading">
              {t('Mission & Vision')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">

            <motion.div
              variants={fadeInUp}
              className="bg-pcfi-green-800 text-white rounded-2xl p-8 shadow-lg"
            >
              <div className="w-12 h-12 bg-pcfi-gold-500 rounded-xl flex items-center justify-center mb-4">
                <Target className="w-6 h-6 text-white" />
              </div>

              <h3 className="font-display text-xl font-bold text-pcfi-gold-300 mb-3">
                {text(blocks.mission?.title || '', blocks.mission?.translations?.ne, 'title')}
              </h3>

              <p className="text-pcfi-green-100 leading-relaxed text-sm">
                {text(blocks.mission?.content || '', blocks.mission?.translations?.ne, 'content')}
              </p>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="bg-pcfi-green-800 text-white rounded-2xl p-8 shadow-lg"
            >
              <div className="w-12 h-12 bg-pcfi-gold-500 rounded-xl flex items-center justify-center mb-4">
                <EyeIcon className="w-6 h-6 text-white" />
              </div>

              <h3 className="font-display text-xl font-bold text-pcfi-gold-300 mb-3">
                {text(blocks.vision?.title || '', blocks.vision?.translations?.ne, 'title')}
              </h3>

              <p className="text-pcfi-green-100 leading-relaxed text-sm">
                {text(blocks.vision?.content || '', blocks.vision?.translations?.ne, 'content')}
              </p>
            </motion.div>

          </div>
        </div>
      </motion.section>

      {/* Dynamic Board Members Showcase Panel */}
      {boardMembers.length > 0 && (
        <section className="py-16 bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <div className="text-center mb-12">
              <p className="section-subheading">
                {t('Governance & Strategy')}
              </p>

              <h2 className="section-heading">
                {t('Board of Directors')}
              </h2>
            </div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 items-start"
            >
              {boardMembers.map((member) => (
                <BoardMemberCard
                  key={member.id}
                  member={member}
                />
              ))}
            </motion.div>

          </div>
        </section>
      )}

      {/* Dynamic Employees / Team Showcase Panel */}
      {employees.length > 0 && (
        <section className="py-16 bg-white border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <div className="text-center mb-12">
              <p className="section-subheading">
                {t('Dedicated Team')}
              </p>

              <h2 className="section-heading">
                {t('Meet Our Team')}
              </h2>
            </div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={staggerContainer}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto"
            >
              {employees.map((emp) => (
                <EmployeeCard
                  key={emp.id}
                  employee={emp}
                />
              ))}
            </motion.div>

          </div>
        </section>
      )}

      {/* Contact Strip */}
      {(contactPhones.length > 0 || contactEmails.length > 0 || officeLocation) && (
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={fadeInUp}
          className="py-16 bg-gray-50 border-t border-gray-100"
        >
          <div className="max-w-4xl mx-auto px-4 text-center">

            <h2 className="section-heading">
              {t('Get in Touch')}
            </h2>

            <p className="text-gray-500 mb-8">
              {t("We'd love to hear from you.")}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

              {contactPhones.length > 0 && <div className="card p-6 flex flex-col items-center text-center">
                <Phone className="w-6 h-6 text-pcfi-green-600 mb-2" />
                {contactPhones.map((phone) => <a key={phone} href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="text-sm text-gray-700 hover:text-pcfi-green-700">{phone}</a>)}
              </div>}

              {contactEmails.length > 0 && <div className="card p-6 flex flex-col items-center text-center">
                <Mail className="w-6 h-6 text-pcfi-green-600 mb-2" />
                {contactEmails.map((email) => <a key={email} href={`mailto:${email}`} className="text-sm text-gray-700 hover:text-pcfi-green-700 break-all">{email}</a>)}
              </div>}

              {officeLocation && <div className="card p-6 flex flex-col items-center text-center transition-transform hover:-translate-y-1">
                <MapPin className="w-6 h-6 text-pcfi-green-600 mb-2" />

                <span className="text-sm text-gray-700">
                  {officeLocation}
                </span>
              </div>}

            </div>
          </div>
        </motion.section>
      )}

    </PublicLayout>
  );
}
